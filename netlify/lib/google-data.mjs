// Read-only calls to Google Analytics (GA4 Data API) and Search Console, as the Google user who approved the dashboard.
// GOOGLE_ANALYTICS_TOKEN is saved by tools/connect-analytics.mjs: { client_id, client_secret, refresh_token }.
// Google limits it to the two read-only scopes below, so it cannot change anything.
export const TOKEN_URL = "https://oauth2.googleapis.com/token";
export const SCOPES = ["https://www.googleapis.com/auth/analytics.readonly", "https://www.googleapis.com/auth/webmasters.readonly"];

export function readCredentials(raw) {
  if (!raw) return null;
  try {
    const { client_id, client_secret, refresh_token } = JSON.parse(raw);
    return client_id && client_secret && refresh_token ? { client_id, client_secret, refresh_token } : null;
  } catch {
    return null;
  }
}

export function createGoogle({ credentials, propertyId, site, fetch = globalThis.fetch, now = Date.now }) {
  let token = null;
  async function accessToken() {
    if (token && token.until > now()) return token.value;
    const res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "refresh_token", ...credentials }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Google sign-in failed (HTTP ${res.status})`);
    const body = await res.json();
    token = { value: body.access_token, until: now() + (body.expires_in - 120) * 1000 };
    return token.value;
  }
  async function post(url, body) {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      const message = (await res.json().catch(() => null))?.error?.message || "";
      throw new Error(`${new URL(url).hostname} HTTP ${res.status} ${message}`.trim().slice(0, 300));
    }
    return res.json();
  }
  const ga = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}`;
  /** GA4 rows as plain objects: { dimensionName: "text", metricName: number }. */
  const rows = (report) =>
    (report.rows || []).map((row) => ({
      ...Object.fromEntries((report.dimensionHeaders || []).map((h, i) => [h.name, row.dimensionValues[i].value])),
      ...Object.fromEntries((report.metricHeaders || []).map((h, i) => [h.name, Number(row.metricValues[i].value) || 0])),
    }));
  return {
    report: async (body) => {
      const result = await post(`${ga}:runReport`, body);
      return { rows: rows(result), timeZone: result.metadata?.timeZone };
    },
    realtime: async (body) => rows(await post(`${ga}:runRealtimeReport`, body)),
    search: async (body) => (await post(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, body)).rows || [],
  };
}

/** Runs named jobs a few at a time (GA4 allows 10 at once). A failed job gives null and its name in `failed`. */
export async function runAll(jobs, limit = 5) {
  const names = Object.keys(jobs);
  const out = {};
  const failed = [];
  await Promise.all(
    Array.from({ length: limit }, async () => {
      for (let name = names.shift(); name; name = names.shift()) {
        try {
          out[name] = await jobs[name]();
        } catch (error) {
          console.error(`Analytics report "${name}" failed: ${error.message}`);
          out[name] = null;
          failed.push(name);
        }
      }
    }),
  );
  return { out, failed };
}
