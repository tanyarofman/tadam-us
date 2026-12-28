// A stand-in for Google with invented numbers, for the tests and for looking at the dashboard without a Google key.
const iso = (t) => new Date(t).toISOString().slice(0, 10);
export const NOW = new Date("2026-12-22T15:00:00Z");
const visit = (sessions, engagedSessions, seconds) => ({ sessions, engagedSessions, userEngagementDuration: sessions * seconds });
const CHANNELS = [["Organic Search", 6], ["Organic Social", 5], ["Direct", 14], ["Referral", 1]];
const allowed = (channel, filter) => {
  const text = JSON.stringify(filter || {});
  if (text.includes('"notExpression"')) return channel !== "Direct";
  if (text.includes("Organic Search")) return channel === "Organic Search";
  if (text.includes("Organic Social")) return channel === "Organic Social";
  return true;
};

export function fakeGoogle({ broken = [], calls = [] } = {}) {
  const answer = (body) => {
    const dims = body.dimensions?.map((d) => d.name).join("+") || "";
    const two = body.dateRanges.length > 1;
    const event = JSON.stringify(body.dimensionFilter || {}).match(/"value":"(cta_create_click|create_start)"/)?.[1];
    const both = (rows) => (two ? rows.flatMap((r) => [{ ...r, dateRange: "current" }, { ...r, ...Object.fromEntries(Object.entries(r).filter(([, v]) => typeof v === "number").map(([k, v]) => [k, Math.round(v * 0.7)])), dateRange: "previous" }]) : rows);
    if (event === "cta_create_click") return dims === "pagePath"
      ? [{ pagePath: "/", totalUsers: 9 }, { pagePath: "/blog/christmas-trivia-questions/", totalUsers: 2 }]
      : [["hero", "/", "20261210", 5], ["hero", "/", "20261212", 4], ["article:christmas-trivia-questions:end", "/blog/christmas-trivia-questions/", "20261211", 3], ["(not set)", "/", "20261130", 2], ["(not set)", "/about/", "20261215", 1]]
        .map(([placement, pagePath, date, eventCount]) => ({ "customEvent:placement": placement, pagePath, date, eventCount }));
    if (dims === "customEvent:variant+eventName") return [["site", 4, 1, 2], ["blog", 3, 1, 2], ["create", 1, 1, 0], ["checkout", 1, 0, 1]]
      .flatMap(([place, saw, took, closed]) => [["exit_offer_shown", saw], ["exit_offer_claim", took], ["exit_offer_dismiss", closed]].filter(([, n]) => n).map(([eventName, totalUsers]) => ({ "customEvent:variant": place, eventName, totalUsers })));
    if (dims === "orderCoupon") return both([{ orderCoupon: "exit-offer-25", totalUsers: 1 }, { orderCoupon: "(not set)", totalUsers: 1 }]);
    if (event === "create_start") return [{ sessionSource: "google", totalUsers: 6 }];
    if (dims === "" && body.metrics[0].name === "totalUsers") return both([{ totalUsers: 21 }]);
    if (dims === "" && body.dateRanges[0].startDate === "today") return [{ sessions: 12, totalUsers: 11, engagedSessions: 7 }];
    if (dims === "") return both([{ ...visit(204, 120, 84), totalUsers: 190, newUsers: 171, screenPageViews: 412, purchaseRevenue: 173.25, ecommercePurchases: 2 }]);
    if (dims === "date+sessionDefaultChannelGroup") {
      const count = Number(body.dateRanges[0].startDate.match(/^\d+/)[0]);
      return Array.from({ length: count }, (_, i) => CHANNELS.filter(([c]) => allowed(c, body.dimensionFilter)).map(([c, n]) => {
        const sessions = Math.max(0, Math.round(n * (0.4 + i / count) + 3 * Math.sin(i * 2.1 + n)));
        return { date: iso(NOW - (count - i) * 864e5).replaceAll("-", ""), sessionDefaultChannelGroup: c, ...visit(sessions, Math.round(sessions / 2), 60) };
      })).flat();
    }
    if (dims === "sessionSource+sessionDefaultChannelGroup") return [["google", "Organic Search", 107, 73, 100], ["pinterest", "Organic Social", 65, 33, 90], ["facebook.com", "Organic Social", 24, 4, 3], ["chatgpt.com", "Referral", 4, 3, 140], ["chatgpt.com", "Organic Search", 1, 1, 60], ["thankyou.com", "Referral", 1, 0, 0], ["(not set)", "Unassigned", 2, 0, 5], ["(direct)", "Direct", 317, 40, 4]]
      .filter((r) => allowed(r[1], body.dimensionFilter)).map(([sessionSource, sessionDefaultChannelGroup, ...v]) => ({ sessionSource, sessionDefaultChannelGroup, ...visit(...v) }));
    if (dims === "landingPage") return [["/blog/christmas-trivia-questions", 67, 38, 90], ["/blog/pass-the-parcel-tasks", 43, 30, 139], ["/", 24, 11, 12], ["(not set)", 3, 0, 0]].map(([landingPage, ...v]) => ({ landingPage, ...visit(...v) }));
    if (dims === "country") return [["United States", 123, 66, 69], ["United Kingdom", 24, 18, 92], ["Canada", 15, 10, 101], ["Australia", 11, 8, 130]].map(([country, ...v]) => ({ country, ...visit(...v) }));
    if (dims === "deviceCategory") return [["mobile", 116, 62, 71], ["desktop", 72, 48, 110], ["tablet", 16, 10, 65]].map(([deviceCategory, ...v]) => ({ deviceCategory, ...visit(...v) }));
    if (dims === "dayOfWeek+hour") return Array.from({ length: 168 }, (_, i) => ({ dayOfWeek: String(Math.floor(i / 24)), hour: String(i % 24).padStart(2, "0"), sessions: i % 24 < 7 ? 0 : (i * 7) % 6 }));
    if (dims === "eventName") return both([["create_start", 14], ["create_reach_questions", 12], ["create_reach_juicy", 4], ["create_reach_photos", 5], ["create_reach_host", 3], ["create_reach_payment", 2], ["create_order_submit", 2], ["purchase", 2], ["cta_create_click", 12], ["pricing_view", 10], ["demo_modal_open", 3], ["exit_offer_shown", 9], ["exit_offer_claim", 3], ["exit_offer_dismiss", 5]].map(([eventName, totalUsers]) => ({ eventName, totalUsers, eventCount: totalUsers + 2 })));
    if (dims === "pagePath") return [["/", 40, 15], ["/blog/christmas-trivia-questions/", 60, 92], ["/blog/pass-the-parcel-tasks/", 30, 139], ["/blog/pass-the-parcel-tasks", 11, 139], ["/create/", 21, 40]].map(([pagePath, totalUsers, s]) => ({ pagePath, totalUsers, screenPageViews: totalUsers + 5, userEngagementDuration: totalUsers * s }));
    throw new Error(`No sample for ${dims}`);
  };
  return {
    report: async (body) => {
      calls.push(body);
      const dims = body.dimensions?.map((d) => d.name).join("+") || "";
      if (broken.includes(dims)) throw new Error("quota");
      return { rows: answer(body), timeZone: "America/New_York" };
    },
    realtime: async (body) => {
      const d = body.dimensions[0]?.name;
      if (!d) return [{ activeUsers: 4 }];
      if (d === "minutesAgo") return [["00", 2], ["03", 1], ["11", 3], ["24", 1]].map(([minutesAgo, activeUsers]) => ({ minutesAgo, activeUsers }));
      if (d === "unifiedScreenName") return [{ unifiedScreenName: "Christmas Trivia Questions | Tadam!", activeUsers: 3 }, { unifiedScreenName: "<img src=x onerror=alert(1)>", activeUsers: 1 }];
      if (d === "country") return [{ country: "United States", activeUsers: 3 }, { country: "Canada", activeUsers: 1 }];
      return [{ eventName: "page_view", eventCount: 9 }, { eventName: "cta_create_click", eventCount: 1 }];
    },
    search: async ({ dimensions: [d], startDate, endDate }) => {
      if (d === "date") {
        const out = [];
        for (let t = Date.parse(startDate); t <= Date.parse(endDate) && iso(t) <= "2026-12-20"; t += 864e5) out.push({ keys: [iso(t)], clicks: 4 + (out.length % 9), impressions: 500 + ((out.length * 97) % 600), position: 40 - out.length / 8 });
        return out;
      }
      if (d === "query") return [["pass the parcel forfeits", 9, 210, 8.2], ["christmas trivia questions", 3, 900, 28.4], ["pass the parcel ideas for adults", 1, 340, 11.6]].map(([k, clicks, impressions, position]) => ({ keys: [k], clicks, impressions, position }));
      return [["https://tadamevents.com/blog/pass-the-parcel-tasks/", 24, 1051, 9.4], ["https://tadamevents.com/blog/christmas-trivia-questions/", 10, 457, 28.5]].map(([k, clicks, impressions, position]) => ({ keys: [k], clicks, impressions, position }));
    },
  };
}
