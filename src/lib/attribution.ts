/**
 * Where a buyer came from, saved with their order (field "source", shown in the team's order email).
 *
 * Every page records the visit's entry point when the visitor arrives from another site or with utm_ tags:
 * - first: the first entry this browser ever recorded (never overwritten),
 * - last: the latest entry that wasn't direct (so a buyer who found a blog article and later typed the address
 *   keeps the article as "last").
 * Only the source, medium, campaign, landing path and date are kept, in localStorage ("tadam-src"); nothing personal.
 *
 * Consent: same rule as the cookie banner (src/components/ConsentBanner.astro). In Europe nothing is stored until the
 * visitor accepts cookies; a visitor who declined is never stored. Their orders say "unknown (no cookie consent)".
 */

export type Touch = { s: string; m: string; c?: string; l: string; t: string };
type Saved = { first?: Touch; last?: Touch };

const KEY = "tadam-src";

/** Search engines by host; checked after the AI assistants, so gemini.google.com isn't counted as Google search. */
const AI = /(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai|you\.com|phind\.com)$/;
const SEARCH: [RegExp, string][] = [
  [/(^|\.)google\.[a-z.]+$/, "google"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)duckduckgo\.com$/, "duckduckgo"],
  [/(^|\.)search\.yahoo\.com$|(^|\.)yahoo\.com$/, "yahoo"],
  [/(^|\.)ecosia\.org$/, "ecosia"],
  [/(^|\.)search\.brave\.com$/, "brave"],
  [/(^|\.)yandex\.[a-z.]+$/, "yandex"],
  [/(^|\.)baidu\.com$/, "baidu"],
];
const SOCIAL = /(^|\.)(pinterest\.[a-z.]+|pin\.it|facebook\.com|fb\.com|instagram\.com|t\.co|x\.com|twitter\.com|linkedin\.com|lnkd\.in|reddit\.com|tiktok\.com|youtube\.com|whatsapp\.com)$/;

const clean = (v: string | null | undefined, n = 60) => (v || "").trim().toLowerCase().slice(0, n);

/**
 * The entry point of this page view, or null when the visitor came from another page of this site.
 * `ref` is document.referrer, `url` is location.href, `host` is this site's host.
 */
export function classify(url: string, ref: string, host: string, now = new Date()): Touch | null {
  const u = new URL(url);
  const q = u.searchParams;
  const t = now.toISOString().slice(0, 10);
  const l = u.pathname.slice(0, 120);
  const utm = clean(q.get("utm_source"));
  if (utm) return { s: utm, m: clean(q.get("utm_medium")) || "(not set)", c: clean(q.get("utm_campaign")) || undefined, l, t };
  let rh = "";
  try {
    rh = ref ? new URL(ref).hostname.replace(/^www\./, "") : "";
  } catch {
    rh = "";
  }
  if (rh && rh === host.replace(/^www\./, "")) return null;
  if (!rh) return { s: "(direct)", m: "(none)", l, t };
  if (AI.test(rh)) return { s: rh, m: "ai", l, t };
  for (const [re, name] of SEARCH) if (re.test(rh)) return { s: name, m: "organic", l, t };
  if (SOCIAL.test(rh)) return { s: rh, m: "social", l, t };
  return { s: rh, m: "referral", l, t };
}

/** The first and last touch after this page view. */
export function merge(saved: Saved, touch: Touch | null): Saved {
  if (!touch) return saved;
  const next: Saved = { ...saved };
  next.first ||= touch;
  if (touch.m !== "(none)" || !next.last) next.last = touch;
  return next;
}

/** True when the visitor's choice (or the default for their region) allows storing analytics data. */
export function mayStore(consent: string | null, timeZone: string): boolean {
  if (consent === "denied") return false;
  if (consent === "granted") return true;
  const europe = timeZone.startsWith("Europe/") || /^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)$|^Arctic\//.test(timeZone);
  return !europe;
}

function allowed(): boolean {
  try {
    return mayStore(localStorage.getItem("tadam-consent"), Intl.DateTimeFormat().resolvedOptions().timeZone || "");
  } catch {
    return false;
  }
}

function read(): Saved {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    return {};
  }
}

/** Runs on every page (Base.astro). */
export function recordVisit() {
  if (!allowed()) return;
  try {
    const saved = read();
    const next = merge(saved, classify(location.href, document.referrer, location.hostname));
    if (next !== saved) localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: nothing to record */
  }
}

const fmt = (x: Touch) => `${x.s} / ${x.m}${x.c ? ` (${x.c})` : ""}, landed on ${x.l}, ${x.t}`;

/** One line for the order, e.g. "first: google / organic, landed on /blog/60th-birthday-party-ideas/, 2026-12-02". */
export function describe(saved: Saved, canStore = true): string {
  if (!saved.first) return canStore ? "unknown" : "unknown (no cookie consent)";
  const first = `first: ${fmt(saved.first)}`;
  const last = saved.last && JSON.stringify(saved.last) !== JSON.stringify(saved.first) ? ` | last: ${fmt(saved.last)}` : "";
  return (first + last).slice(0, 400);
}

/** The order's "source" field (src/scripts/create.ts). */
export function orderSource(): string {
  return describe(read(), allowed());
}

/**
 * Where this browser's buyer came in, as GA4 event parameters (only when storage is allowed and a touch was recorded):
 * entry_page = the landing page of the last non-direct visit, entry_source / entry_medium / entry_campaign = its utm or referrer.
 * Sent with the create_* and purchase events so a sale can be tied to the money page that started it (docs/seo/utm.md).
 */
export function entryParams(): Record<string, string> {
  const t = read().last ?? read().first;
  if (!t || !allowed()) return {};
  const out: Record<string, string> = { entry_page: t.l, entry_source: t.s, entry_medium: t.m };
  if (t.c) out.entry_campaign = t.c;
  return out;
}
