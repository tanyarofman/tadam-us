// /api/analytics/*: the data behind the private dashboard at /analytics (Tanya and Ilan only).
//   POST login   { password }          sets a 30-day cookie; attempts are limited (../lib/analytics-auth.mjs)
//   POST logout
//   GET  data?range=28&segment=people  Google Analytics, Search Console and order counts, cached for 10 minutes
//   GET  live                          the last 30 minutes, cached for 25 seconds
// Needs ANALYTICS_PASSWORD, ANALYTICS_SESSION_SECRET and GOOGLE_ANALYTICS_TOKEN (docs/analytics.md).
import { getStore } from "@netlify/blobs";
import { allowAttempt, COOKIE, makeSession, readCookie, samePassword, sessionCookie, validSession } from "../lib/analytics-auth.mjs";
import { buildLive, buildReport, RANGES, SEGMENTS } from "../lib/analytics-report.mjs";
import { createGoogle, readCredentials } from "../lib/google-data.mjs";
import { ORDER_ID, ordersStore } from "../lib/orders.mjs";
import { exitOfferEnabled } from "../lib/exit-offer.mjs";
import { EXIT_OFFER } from "../../shared/exit-offer.mjs";

const PROPERTY_ID = "565812876";
const SEARCH_SITE = "sc-domain:tadamevents.com";
const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", ...headers } });

let google; // kept between calls to the same instance, so the Google token is reused

/** Only the fields that are counted are kept in memory. */
async function readOrders(context) {
  const store = getStore({ name: ordersStore(context) });
  const { directories } = await store.list({ directories: true });
  const ids = directories.filter((id) => ORDER_ID.test(id));
  const orders = [];
  for (let i = 0; i < ids.length; i += 20) {
    orders.push(...(await Promise.all(ids.slice(i, i + 20).map((id) => store.get(`${id}/order.json`, { type: "json" })))));
  }
  return orders.filter(Boolean).map(({ createdAt, status, paymentSource, offer, discount }) => ({ createdAt, status, paymentSource, offer: offer?.kind === "exit", discounted: Boolean(discount) }));
}

/** A fresh copy when there is one. If Google fails, the last good copy with `stale: true`. */
async function cached(store, key, seconds, build) {
  const saved = await store.get(key, { type: "json" }).catch(() => null);
  if (saved && Date.now() - Date.parse(saved.builtAt) < seconds * 1000) return saved;
  const fresh = await build();
  if (fresh.failed.length) return saved ? { ...saved, stale: true } : fresh;
  await store.setJSON(key, fresh).catch((error) => console.error("Analytics cache:", error.message));
  return fresh;
}

export default async (req, context) => {
  const url = new URL(req.url);
  const action = url.pathname.split("/").filter(Boolean).pop();
  const keys = { password: process.env.ANALYTICS_PASSWORD, secret: process.env.ANALYTICS_SESSION_SECRET };
  const secure = url.protocol === "https:";
  if (!keys.password || !keys.secret) return json(503, { error: "not-configured" });
  const store = getStore({ name: "analytics", consistency: "strong" });

  if (req.method === "POST") {
    if (req.headers.get("origin") !== url.origin) return json(403, { error: "origin" });
    if (action === "logout") return json(200, { ok: true }, { "Set-Cookie": sessionCookie("", { secure, clear: true }) });
    if (action !== "login") return json(404, { error: "not-found" });
    const raw = await req.text();
    if (raw.length > 500) return json(413, { error: "size" });
    let password;
    try {
      password = JSON.parse(raw).password;
    } catch {
      return json(400, { error: "body" });
    }
    if (!(await allowAttempt(store, context?.ip || "unknown"))) return json(429, { error: "too-many" });
    if (!samePassword(password, keys.password)) return json(401, { error: "password" });
    return json(200, { ok: true }, { "Set-Cookie": sessionCookie(makeSession(keys), { secure }) });
  }
  if (req.method !== "GET") return json(405, { error: "method" });
  if (!validSession(readCookie(req.headers.get("cookie"), COOKIE), keys)) return json(401, { error: "signed-out" });

  const credentials = readCredentials(process.env.GOOGLE_ANALYTICS_TOKEN);
  if (!credentials) return json(503, { error: "not-connected" });
  google ||= createGoogle({ credentials, propertyId: PROPERTY_ID, site: SEARCH_SITE });

  if (action === "live") return json(200, await cached(store, "live", 25, () => buildLive(google)));
  if (action === "data") {
    const range = Number(url.searchParams.get("range") || 28);
    const segment = url.searchParams.get("segment") || "people";
    if (!RANGES.includes(range) || !SEGMENTS.includes(segment)) return json(400, { error: "filter" });
    return json(200, await cached(store, `report-v3/${range}-${segment}`, 600, async () => {
      const orders = await readOrders(context).catch((error) => {
        console.error("Analytics orders:", error.message);
        return null;
      });
      return buildReport(google, { range, segment, orders, offer: { on: exitOfferEnabled(), percent: EXIT_OFFER.percent } });
    }));
  }
  return json(404, { error: "not-found" });
};

export const config = { path: "/api/analytics/*" };
