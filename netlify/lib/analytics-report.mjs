// What /analytics asks Google for, and how the answers become the page's data. No network here: see google-data.mjs.
import { runAll } from "./google-data.mjs";

export const RANGES = [7, 28, 90];
/** "people" leaves out Direct: on this site most Direct visits last a few seconds and look automated (Dec 2026 reading). */
export const SEGMENTS = ["people", "search", "social", "all"];
/** Orders saved before this were the team testing the checkout (Tanya, 2026-12-04). */
export const REAL_ORDERS_FROM = "2026-12-04";

const SEARCH = ["Organic Search", "Paid Search"];
const SOCIAL = ["Organic Social", "Paid Social", "Organic Video"];
export const groupOf = (channel) => (channel === "Direct" ? "direct" : SEARCH.includes(channel) ? "search" : SOCIAL.includes(channel) ? "social" : "other");

/** The way to an order, in order. */
export const FUNNEL = [
  ["create_page", "Opened /create"],
  ["create_start", "Picked an event"],
  ["create_reach_questions", "Easy questions"],
  ["create_reach_juicy", "Juicy questions"],
  ["create_reach_photos", "Photos"],
  ["create_reach_host", "Host"],
  ["create_reach_payment", "Payment screen"],
  ["create_order_submit", "Sent the order"],
  ["purchase", "Paid"],
];
export const ACTIONS = [
  ["cta_create_click", "Clicked a Create button"],
  ["pricing_view", "Saw the prices"],
  ["demo_modal_open", "Watched a demo"],
  ["demo_open_big_screen", "Opened a playable demo"],
  ["blog_game_answer", "Answered the blog game card"],
  ["blog_game_name", "Typed a name in the blog card"],
  ["create_prompt_answered", "Wrote a story"],
  ["faq_open", "Opened an FAQ"],
  ["pinterest_save_click", "Saved to Pinterest"],
  ["cta_contact_click", "Clicked contact"],
];
/** The exit offer (docs/exit-offer.md): what people did with the pop-up. Orders made with it are counted from the saved orders. */
export const OFFER = [
  ["exit_offer_shown", "Saw the offer"],
  ["exit_offer_claim", "Took the offer"],
  ["exit_offer_dismiss", "Closed it"],
];
/** Where the pop-up shows (`variant` in src/scripts/exit-offer.ts). GA4 keeps it since "variant" was registered on 2026-12-28. */
export const OFFER_PLACES = [
  ["site", "Site pages"],
  ["blog", "Blog articles"],
  ["create", "Game creator"],
  ["checkout", "After closing the checkout"],
];
/** A purchase made with the exit offer carries this coupon, followed by the percent (src/scripts/create.ts). */
const OFFER_COUPON = "exit-offer";
/** AI assistants by the source name GA4 gives them. The first five are always listed, also with no visits. */
const ASSISTANTS = [
  ["ChatGPT", /chatgpt|openai/i],
  ["Perplexity", /perplexity/i],
  ["Gemini", /gemini|bard\.google/i],
  ["Claude", /claude|anthropic/i],
  ["Copilot", /copilot/i],
  ["DeepSeek", /deepseek/i],
  ["Grok", /(^|\.)grok\b/i],
  ["Meta AI", /(^|\.)meta\.ai$/i],
  ["You.com", /(^|\.)you\.com$/i],
];
const ALWAYS_LISTED = 5;

const NOT_SET = "(not set)";
/** GA4 keeps a button's name only since "placement" was registered (2026-12-06, up to 48 hours to take effect). It never fills in older clicks. */
const BUTTON_NAMES_FROM = "20261208";
const buttonName = (r) => {
  const name = r["customEvent:placement"];
  if (name && name !== NOT_SET) return name;
  return r.date < BUTTON_NAMES_FROM ? "Before buttons had names (until Dec 7)" : `Unnamed button on ${r.pagePath}`;
};
/** GA4's own gaps: a visit with no recorded source or first page, for example a tab that wakes up after a long break. */
const known = (name, instead) => (!name || name === NOT_SET ? instead : name);

const is = (fieldName, value) => ({ filter: { fieldName, stringFilter: { matchType: "EXACT", value } } });
const oneOf = (fieldName, values) => ({ filter: { fieldName, inListFilter: { values } } });
const all = (...parts) => {
  const expressions = parts.filter(Boolean);
  return expressions.length > 1 ? { andGroup: { expressions } } : expressions[0];
};
export function segmentFilter(segment) {
  if (segment === "people") return { notExpression: is("sessionDefaultChannelGroup", "Direct") };
  if (segment === "search") return oneOf("sessionDefaultChannelGroup", SEARCH);
  if (segment === "social") return oneOf("sessionDefaultChannelGroup", SOCIAL);
  return undefined;
}

const iso = (date) => date.toISOString().slice(0, 10);
export const addDays = (day, n) => iso(new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5));
const days = (from, count) => Array.from({ length: count }, (_, i) => addDays(from, i));
export const dayIn = (timeZone, now) => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
const sum = (rows, key) => rows.reduce((n, row) => n + row[key], 0);
const round = (n, digits = 0) => Number(n.toFixed(digits));

const VISIT = ["sessions", "engagedSessions", "userEngagementDuration"];
const visit = (row) => ({ sessions: row.sessions, engaged: row.engagedSessions, seconds: row.sessions ? Math.round(row.userEngagementDuration / row.sessions) : 0 });

/**
 * Complete days only: the period ends yesterday, and is compared with the same number of days before it.
 * @param {any} google
 * @param {{ range: any, segment: any, orders?: any[] | null, offer?: { on: boolean, percent: number }, now?: Date }} options
 */
export async function buildReport(google, { range, segment, orders = [], offer = { on: false, percent: 0 }, now = new Date() }) {
  const current = { name: "current", startDate: `${range}daysAgo`, endDate: "yesterday" };
  const previous = { name: "previous", startDate: `${range * 2}daysAgo`, endDate: `${range + 1}daysAgo` };
  const filter = segmentFilter(segment);
  const ask = (dimensions, metrics, { dates = [current], where, limit = 50 } = {}) => () =>
    google.report({
      dateRanges: dates,
      dimensions: dimensions.map((name) => ({ name })),
      metrics: metrics.map((name) => ({ name })),
      dimensionFilter: all(filter, where),
      orderBys: [{ metric: { metricName: metrics[0] }, desc: true }],
      limit,
    });
  const createPage = { filter: { fieldName: "pagePath", stringFilter: { matchType: "BEGINS_WITH", value: "/create/" } } };

  const { out, failed } = await runAll({
    totals: ask([], ["sessions", "totalUsers", "newUsers", "engagedSessions", "userEngagementDuration", "screenPageViews", "purchaseRevenue", "ecommercePurchases"], { dates: [current, previous] }),
    daily: ask(["date", "sessionDefaultChannelGroup"], VISIT, { dates: [{ startDate: previous.startDate, endDate: "yesterday" }], limit: 5000 }),
    sources: ask(["sessionSource", "sessionDefaultChannelGroup"], VISIT, { limit: 200 }),
    landing: ask(["landingPage"], VISIT, { limit: 100 }),
    countries: ask(["country"], VISIT, { limit: 12 }),
    devices: ask(["deviceCategory"], VISIT),
    hours: ask(["dayOfWeek", "hour"], ["sessions"], { limit: 200 }),
    events: ask(["eventName"], ["totalUsers", "eventCount"], { dates: [current, previous], limit: 200 }),
    createPage: ask([], ["totalUsers"], { dates: [current, previous], where: createPage }),
    pages: ask(["pagePath"], ["totalUsers", "screenPageViews", "userEngagementDuration"], { limit: 200 }),
    clicksByPage: ask(["pagePath"], ["totalUsers"], { where: is("eventName", "cta_create_click"), limit: 200 }),
    clicksByButton: ask(["customEvent:placement", "pagePath", "date"], ["eventCount"], { where: is("eventName", "cta_create_click"), limit: 1000 }),
    startsBySource: ask(["sessionSource"], ["totalUsers"], { where: is("eventName", "create_start"), limit: 50 }),
    offerPlaces: ask(["customEvent:variant", "eventName"], ["totalUsers"], { where: oneOf("eventName", OFFER.map(([id]) => id)), limit: 100 }),
    buyers: ask(["orderCoupon"], ["totalUsers"], { dates: [current, previous], where: is("eventName", "purchase") }),
    search: () => searchReport(google, range, now),
  });

  const timeZone = out.totals?.timeZone || out.daily?.timeZone || "America/New_York";
  const today = dayIn(timeZone, now);
  const from = addDays(today, -range);
  const rowsOf = (name) => out[name]?.rows || null;
  const period = (rows, which) => rows.filter((r) => (r.dateRange ?? "current") === which);

  const totals = rowsOf("totals");
  const readTotals = (which) => {
    const r = period(totals, which)[0];
    if (!r) return { sessions: 0, users: 0, newUsers: 0, engaged: 0, seconds: 0, views: 0, revenue: 0, purchases: 0 };
    return { ...visit(r), users: r.totalUsers, newUsers: r.newUsers, views: r.screenPageViews, revenue: round(r.purchaseRevenue, 2), purchases: r.ecommercePurchases };
  };

  const daily = rowsOf("daily") && days(addDays(from, -range), range * 2).map((day) => {
    const point = { day, search: 0, social: 0, other: 0, direct: 0, engaged: 0 };
    for (const r of rowsOf("daily")) {
      if (r.date !== day.replaceAll("-", "")) continue;
      point[groupOf(r.sessionDefaultChannelGroup)] += r.sessions;
      point.engaged += r.engagedSessions;
    }
    return point;
  });

  const events = rowsOf("events");
  const users = (which, name) => period(events, which).find((r) => r.eventName === name)?.totalUsers || 0;
  const createUsers = (which) => (rowsOf("createPage") ? period(rowsOf("createPage"), which)[0]?.totalUsers || 0 : 0);
  const steps = (list) => list.map(([id, label]) => ({
    id,
    label,
    users: id === "create_page" ? createUsers("current") : users("current", id),
    before: id === "create_page" ? createUsers("previous") : users("previous", id),
  }));

  const placeRows = rowsOf("offerPlaces");
  const places = placeRows && [...OFFER_PLACES, [NOT_SET, "Place not recorded"]].map(([id, label]) => {
    const people = (event) => placeRows.find((r) => r["customEvent:variant"] === id && r.eventName === event)?.totalUsers || 0;
    return { id, label, saw: people("exit_offer_shown"), took: people("exit_offer_claim"), closed: people("exit_offer_dismiss") };
  }).filter((p) => p.id !== NOT_SET || p.saw || p.took || p.closed);
  // "Paid" in the funnel is everyone who bought. These are the ones among them who bought with the exit offer.
  const buyers = rowsOf("buyers");
  const offerBuyers = (which) => period(buyers, which).filter((r) => r.orderCoupon?.startsWith(OFFER_COUPON)).reduce((n, r) => n + r.totalUsers, 0);

  const starts = rowsOf("startsBySource");
  const sources = rowsOf("sources") && Object.values(rowsOf("sources").reduce((byName, r) => {
    const s = (byName[r.sessionSource] ??= { name: r.sessionSource, group: groupOf(r.sessionDefaultChannelGroup), sessions: 0, engagedSessions: 0, userEngagementDuration: 0 });
    for (const key of VISIT) s[key] += r[key];
    return byName;
  }, Object.create(null))).map((s) => ({ name: s.name, group: s.group, ...visit(s), starts: starts ? starts.find((r) => r.sessionSource === s.name)?.totalUsers || 0 : null }))
    .sort((a, b) => b.sessions - a.sessions);

  const ai = sources && ASSISTANTS.map(([name, pattern]) => {
    const found = rowsOf("sources").filter((r) => pattern.test(r.sessionSource));
    return { name, ...visit(Object.fromEntries(VISIT.map((key) => [key, sum(found, key)]))) };
  }).filter((a, i) => i < ALWAYS_LISTED || a.sessions).sort((a, b) => b.sessions - a.sessions);

  const buttons = rowsOf("clicksByButton") && Object.entries(rowsOf("clicksByButton").reduce((byName, r) => {
    byName[buttonName(r)] = (byName[buttonName(r)] || 0) + r.eventCount;
    return byName;
  }, Object.create(null))).map(([name, clicks]) => ({ name, clicks })).sort((a, b) => b.clicks - a.clicks).slice(0, 10);

  // A page and its address without the last slash are one page.
  const path = (value) => (value === "" || value === "(not set)" ? "(not set)" : value.endsWith("/") ? value : `${value}/`);
  const clicks = rowsOf("clicksByPage");
  const pages = rowsOf("pages") && Object.values(rowsOf("pages").reduce((byPath, r) => {
    const p = (byPath[path(r.pagePath)] ??= { path: path(r.pagePath), users: 0, views: 0, seconds: 0 });
    p.users += r.totalUsers;
    p.views += r.screenPageViews;
    p.seconds += r.userEngagementDuration;
    return byPath;
  }, Object.create(null))).filter((p) => !/^\/(create|editor|game|analytics)\//.test(p.path)).map((p) => ({
    ...p,
    seconds: p.users ? Math.round(p.seconds / p.users) : 0,
    clicks: clicks ? clicks.filter((r) => path(r.pagePath) === p.path).reduce((n, r) => n + r.totalUsers, 0) : null,
  })).sort((a, b) => b.users - a.users);

  const heat = rowsOf("hours") && Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) => rowsOf("hours").filter((r) => Number(r.dayOfWeek) === d && Number(r.hour) === h).reduce((n, r) => n + r.sessions, 0)));

  const report = {
    range, segment, timeZone, from, to: addDays(today, -1), builtAt: now.toISOString(), failed,
    totals: totals && { current: readTotals("current"), previous: readTotals("previous") },
    daily: daily && { current: daily.slice(range), previous: daily.slice(0, range) },
    sources: sources?.slice(0, 12).map((s) => ({ ...s, name: known(s.name, "Unknown (not recorded)") })) ?? null,
    ai,
    landing: rowsOf("landing")?.map((r) => ({ path: known(path(r.landingPage), "Unknown (not recorded)"), ...visit(r) })).slice(0, 10) ?? null,
    countries: rowsOf("countries")?.map((r) => ({ name: known(r.country, "Unknown country"), ...visit(r) })) ?? null,
    devices: rowsOf("devices")?.map((r) => ({ name: r.deviceCategory, ...visit(r) })) ?? null,
    heat,
    funnel: events && rowsOf("createPage") ? steps(FUNNEL) : null,
    actions: events && steps(ACTIONS),
    pages: pages?.slice(0, 15) ?? null,
    quietPages: pages && clicks ? pages.filter((p) => p.users >= 10 && p.seconds >= 30 && p.clicks === 0 && p.path !== "/").slice(0, 8) : null,
    buttons,
    search: out.search,
    orders: orderCounts(orders, from, addDays(today, -1), timeZone),
    offer: {
      ...offer,
      people: events ? steps(OFFER) : null,
      places,
      buyers: buyers && { users: offerBuyers("current"), before: offerBuyers("previous") },
      orders: offerOrders(orders, from, addDays(today, -1), timeZone),
    },
  };
  return { ...report, insights: insights(report) };
}

/** Search Console is two or three days behind, so its period ends on its own last day with data. */
async function searchReport(google, range, now) {
  const to = iso(now);
  const byDay = await google.search({ startDate: addDays(to, -(range * 2 + 6)), endDate: to, dimensions: ["date"], rowLimit: 1000 });
  if (!byDay.length) return { empty: true };
  const last = byDay.map((r) => r.keys[0]).sort().at(-1);
  const from = addDays(last, 1 - range);
  const before = addDays(from, -range);
  const point = (day) => {
    const r = byDay.find((row) => row.keys[0] === day);
    return { day, clicks: r?.clicks || 0, impressions: r?.impressions || 0, position: r?.position || 0 };
  };
  const total = (list) => {
    const impressions = sum(list, "impressions");
    return { clicks: sum(list, "clicks"), impressions, position: impressions ? round(list.reduce((n, d) => n + d.position * d.impressions, 0) / impressions, 1) : 0 };
  };
  const by = (dimension, startDate, endDate) => google.search({ startDate, endDate, dimensions: [dimension], rowLimit: 1000 });
  const [queries, pages, pagesBefore] = await Promise.all([by("query", from, last), by("page", from, last), by("page", before, addDays(from, -1))]);
  const row = (r) => ({ name: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: round(r.position, 1) });
  const daily = days(from, range).map(point);
  const old = new Map(pagesBefore.map((r) => [r.keys[0], r]));
  return {
    from, to: last, daily,
    current: total(daily),
    previous: total(days(before, range).map(point)),
    queries: queries.map(row).sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 12),
    pages: pages.map((r) => ({ ...row(r), clicksBefore: old.get(r.keys[0])?.clicks || 0, positionBefore: old.has(r.keys[0]) ? round(old.get(r.keys[0]).position, 1) : null }))
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 12),
    // seen often, just below or at the bottom of the first page: a small improvement brings visits
    almost: queries.map(row).filter((q) => q.position > 7 && q.position <= 20 && q.impressions >= 10).sort((a, b) => b.impressions - a.impressions).slice(0, 10),
  };
}

/** The orders of the period, without the team's early test orders. */
const inPeriod = (orders, from, to, timeZone) => orders.filter((o) => {
  const day = o?.createdAt && dayIn(timeZone, new Date(o.createdAt));
  return day && day >= REAL_ORDERS_FROM && day >= from && day <= to;
});

/** Counts only: names, emails and stories in the orders never leave the server. */
export function orderCounts(orders, from, to, timeZone) {
  if (!orders) return null;
  const count = { started: 0, paid: 0, free: 0, review: 0 };
  for (const o of inPeriod(orders, from, to, timeZone)) {
    count.started++;
    if (o.paymentSource === "complimentary-email-exemption") count.free++;
    else if (o.status === "needs-review") count.review++;
    else if (o.status !== "awaiting-payment") count.paid++;
  }
  return count;
}

/** Orders that reached the checkout with the exit offer, and the ones paid with its discount. */
export function offerOrders(orders, from, to, timeZone) {
  if (!orders) return null;
  const withOffer = inPeriod(orders, from, to, timeZone).filter((o) => o.offer);
  return { started: withOffer.length, paid: withOffer.filter((o) => o.status === "paid" && o.discounted).length };
}

const plural = (n, one, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const change = (now, before) => Math.round(((now - before) / before) * 100);
/** Plain sentences made from the numbers. Each has a minimum size, so one or two visits never become a "trend". */
export function insights(r) {
  const list = [];
  const add = (tone, title, text) => list.push({ tone, title, text });
  if (r.totals) {
    const { current: c, previous: p } = r.totals;
    if (p.sessions >= 20 && Math.abs(change(c.sessions, p.sessions)) >= 10) {
      const up = c.sessions > p.sessions;
      add(up ? "good" : "bad", `Visits are ${up ? "up" : "down"} ${Math.abs(change(c.sessions, p.sessions))}%`, `${plural(c.sessions, "visit")}, compared with ${p.sessions.toLocaleString("en-US")} in the ${r.range} days before.`);
    }
  }
  if (r.funnel) {
    // "That's enough" skips the juicy questions, so a later step also counts for the ones before it
    const [open, ...rest] = r.funnel.map((step, i, steps) => ({ ...step, users: Math.max(...steps.slice(i).map((s) => s.users)) }));
    if (open.users >= 10) {
      let worst = null;
      let from = open;
      for (const step of rest) {
        const lost = from.users - step.users;
        if (from.users >= 5 && lost > 0 && (!worst || lost > worst.lost)) worst = { lost, from, step };
        from = step;
      }
      if (worst) add("bad", `The biggest drop is after "${worst.from.label}"`, `${plural(worst.from.users, "person", "people")} got that far, ${worst.step.users} reached "${worst.step.label}".`);
    }
  }
  if (r.sources) {
    const big = r.sources.filter((s) => s.sessions >= 10 && s.group !== "direct");
    const best = [...big].sort((a, b) => b.seconds - a.seconds)[0];
    const weak = [...big].sort((a, b) => a.engaged / a.sessions - b.engaged / b.sessions)[0];
    if (best && best.seconds >= 30) add("good", `${best.name} brings the most attentive visitors`, `${plural(best.sessions, "visit")}, ${Math.floor(best.seconds / 60)}:${String(best.seconds % 60).padStart(2, "0")} on average.`);
    if (weak && weak !== best && weak.engaged / weak.sessions < 0.3) add("bad", `Most visitors from ${weak.name} leave at once`, `Only ${Math.round((weak.engaged / weak.sessions) * 100)}% of ${plural(weak.sessions, "visit")} engaged with the page.`);
  }
  const assistants = r.ai?.filter((s) => s.sessions) || [];
  if (assistants.length) add("good", "AI assistants are sending visitors", assistants.slice(0, 3).map((s) => `${s.name}: ${plural(s.sessions, "visit")}`).join(", ") + ".");
  if (r.quietPages?.length) {
    const p = r.quietPages[0];
    add("idea", "People read this page, but nobody clicks Create", `${p.path} had ${plural(p.users, "reader")} and no Create clicks.`);
  }
  if (r.search?.almost?.length) {
    const q = r.search.almost[0];
    add("idea", `"${q.name}" is close to the top of Google`, `Average position ${q.position}, shown ${plural(q.impressions, "time")}. A stronger page could bring visits.`);
  }
  return list.slice(0, 6);
}

/** The last 30 minutes, and today so far. GA4's live report cannot be filtered by channel, so this is all traffic. */
export async function buildLive(google, now = new Date()) {
  const live = (dimension, metric = "activeUsers", limit = 6) => () =>
    google.realtime({ dimensions: dimension ? [{ name: dimension }] : [], metrics: [{ name: metric }], orderBys: [{ metric: { metricName: metric }, desc: true }], limit });
  const { out, failed } = await runAll({
    total: live(null),
    minutes: live("minutesAgo", "activeUsers", 30),
    pages: live("unifiedScreenName"),
    countries: live("country"),
    events: live("eventName", "eventCount", 100),
    today: () => google.report({ dateRanges: [{ startDate: "today", endDate: "today" }], metrics: ["sessions", "totalUsers", "engagedSessions"].map((name) => ({ name })) }),
  });
  const names = (rows, key) => rows?.map((r) => ({ name: r[key], users: r.activeUsers })) ?? null;
  const labels = new Map([...ACTIONS, ...FUNNEL, ...OFFER]);
  const today = out.today?.rows[0];
  return {
    builtAt: now.toISOString(),
    failed,
    now: out.total ? out.total[0]?.activeUsers || 0 : null,
    minutes: out.minutes && Array.from({ length: 30 }, (_, i) => out.minutes.find((r) => Number(r.minutesAgo) === 29 - i)?.activeUsers || 0),
    pages: names(out.pages, "unifiedScreenName"),
    countries: names(out.countries, "country"),
    actions: out.events && out.events.filter((r) => labels.has(r.eventName)).map((r) => ({ name: labels.get(r.eventName), count: r.eventCount })).slice(0, 5),
    today: out.today && { sessions: today?.sessions || 0, users: today?.totalUsers || 0, engaged: today?.engagedSessions || 0 },
  };
}
