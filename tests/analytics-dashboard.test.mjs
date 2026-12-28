import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { allowAttempt, makeSession, MAX_PER_ADDRESS, MAX_TOTAL, readCookie, samePassword, sessionCookie, validSession } from "../netlify/lib/analytics-auth.mjs";
import { buildLive, buildReport, offerOrders, orderCounts, segmentFilter } from "../netlify/lib/analytics-report.mjs";
import { createGoogle, readCredentials, SCOPES } from "../netlify/lib/google-data.mjs";
import { approve } from "../tools/connect-analytics.mjs";
import { fakeGoogle, NOW } from "./helpers/analytics-google.mjs";

const keys = { password: "example", secret: "s".repeat(32) };
/** Netlify Blobs with real compare-and-set behavior. */
function memoryStore() {
  let data = null;
  let version = 0;
  return {
    getWithMetadata: async () => (data ? { data: structuredClone(data), etag: String(version) } : null),
    setJSON: async (_key, value, options) => {
      if (options.onlyIfNew ? data : options.onlyIfMatch !== String(version)) return { modified: false };
      data = structuredClone(value);
      version++;
      return { modified: true };
    },
  };
}

test("the session is refused when changed, expired, or after a password change", () => {
  const token = makeSession(keys, NOW.getTime());
  assert.ok(validSession(token, keys, NOW.getTime()));
  assert.ok(!validSession(token.replace(/^\d/, "9"), keys, NOW.getTime()));
  assert.ok(!validSession(`${token}x`, keys, NOW.getTime()));
  assert.ok(!validSession(token, keys, NOW.getTime() + 31 * 864e5));
  assert.ok(!validSession(token, { ...keys, password: "other" }, NOW.getTime()));
  assert.ok(!validSession(token, { password: "", secret: "" }, NOW.getTime()));
  for (const bad of ["", undefined, "a.b", "....", "1.2.3"]) assert.ok(!validSession(bad, keys));
});

test("passwords and cookies", () => {
  assert.ok(samePassword("example", "example"));
  assert.ok(!samePassword("Example", "example"));
  assert.ok(!samePassword(undefined, undefined));
  assert.ok(!samePassword("", ""));
  const cookie = sessionCookie("abc", { secure: true });
  assert.match(cookie, /HttpOnly; SameSite=Strict; Max-Age=2592000; Secure$/);
  assert.equal(readCookie(`x=1; ${cookie.split(";")[0]}`), "abc");
  assert.equal(readCookie(null), "");
});

test("guesses are limited per address, in total, and when many come at once", async () => {
  const now = NOW.getTime();
  const one = memoryStore();
  for (let i = 0; i < MAX_PER_ADDRESS; i++) assert.ok(await allowAttempt(one, "1.1.1.1", now));
  assert.ok(!(await allowAttempt(one, "1.1.1.1", now)));
  assert.ok(await allowAttempt(one, "2.2.2.2", now));
  assert.ok(await allowAttempt(one, "1.1.1.1", now + 36e5), "a new hour starts again");
  const many = memoryStore();
  const results = await Promise.all(Array.from({ length: 200 }, (_, i) => allowAttempt(many, `10.0.0.${i}`, now)));
  assert.ok(results.filter(Boolean).length <= MAX_TOTAL);
});

test("the report reads Google's answers and compares complete days", async () => {
  const calls = [];
  const r = await buildReport(fakeGoogle({ calls }), { range: 28, segment: "people", orders: [], now: NOW });
  assert.deepEqual(r.failed, []);
  assert.deepEqual([r.from, r.to], ["2026-11-24", "2026-12-21"]);
  assert.equal(r.totals.current.sessions, 204);
  assert.equal(r.totals.current.seconds, 84);
  assert.equal(r.daily.current.length, 28);
  assert.equal(r.daily.previous.at(-1).day, "2026-11-23");
  assert.ok(r.daily.current.some((d) => d.search > 0) && r.daily.current.every((d) => d.direct === 0));
  assert.equal(r.funnel[0].users, 21);
  assert.equal(r.sources.find((s) => s.name === "google").starts, 6);
  assert.deepEqual(r.ai.map((s) => [s.name, s.sessions]), [["ChatGPT", 5], ["Perplexity", 0], ["Gemini", 0], ["Claude", 0], ["Copilot", 0]]);
  assert.match(r.insights.find((i) => /AI assistants/.test(i.title)).text, /^ChatGPT: 5 visits\.$/);
  assert.deepEqual(r.buttons, [
    { name: "hero", clicks: 9 },
    { name: "article:christmas-trivia-questions:end", clicks: 3 },
    { name: "Before buttons had names (until Dec 7)", clicks: 2 },
    { name: "Unnamed button on /about/", clicks: 1 },
  ]);
  for (const list of [r.sources, r.landing, r.countries, r.buttons]) assert.doesNotMatch(JSON.stringify(list), /not set/);
  const parcel = r.pages.find((p) => p.path === "/blog/pass-the-parcel-tasks/");
  assert.deepEqual([parcel.users, parcel.clicks], [41, 0], "with and without the last slash is one page");
  assert.equal(r.quietPages[0].path, "/blog/pass-the-parcel-tasks/");
  assert.ok(!r.pages.some((p) => p.path.startsWith("/create")));
  assert.equal(r.heat.length, 7);
  assert.equal(r.search.to, "2026-12-20");
  assert.equal(r.search.daily.length, 28);
  assert.deepEqual(r.search.almost.map((q) => q.name), ["pass the parcel ideas for adults", "pass the parcel forfeits"]);
  for (const call of calls) assert.match(JSON.stringify(call.dimensionFilter), /"notExpression"/, "every report is filtered");
  assert.equal(r.insights.find((i) => /biggest drop/.test(i.title)).title, 'The biggest drop is after "Opened /create"');
  assert.doesNotMatch(JSON.stringify(r.insights), /[–—]/);
});

test("every Create button on the site has a name for the dashboard", () => {
  const files = readdirSync("src", { recursive: true }).filter((f) => f.endsWith(".astro"));
  const buttons = files.flatMap((f) => (readFileSync(`src/${f}`, "utf8").match(/<a\b[^>]*data-track="cta_create_click"[^>]*>/g) || []).map((tag) => [f, tag]));
  assert.ok(buttons.length > 15);
  for (const [file, tag] of buttons) assert.match(tag, /data-source=("[^"]+"|\{)/, file);
});

test("one failed report leaves the others", async () => {
  const quiet = console.error;
  console.error = () => {};
  const r = await buildReport(fakeGoogle({ broken: ["country", "eventName"] }), { range: 7, segment: "all", orders: null, now: NOW });
  console.error = quiet;
  assert.deepEqual(r.failed.sort(), ["countries", "events"]);
  assert.equal(r.countries, null);
  assert.equal(r.funnel, null);
  assert.equal(r.orders, null);
  assert.ok(r.sources.length);
  assert.equal(segmentFilter("all"), undefined);
});

test("orders are counted without test orders or personal details", () => {
  const at = (day) => `2026-${day}T15:00:00Z`;
  const orders = [
    { createdAt: at("11-26"), status: "paid", email: "a@example.com" },
    { createdAt: at("12-10"), status: "awaiting-payment" },
    { createdAt: at("12-11"), status: "paid" },
    { createdAt: at("12-12"), status: "paid", paymentSource: "complimentary-email-exemption" },
    { createdAt: at("12-22"), status: "paid" },
    {},
  ];
  assert.deepEqual(orderCounts(orders, "2026-11-24", "2026-12-21", "America/New_York"), { started: 3, paid: 1, free: 1, review: 0 });
});

test("the exit offer is counted from the pop-up to the paid order", async () => {
  const at = (day) => `2026-${day}T15:00:00Z`;
  const orders = [
    { createdAt: at("12-10"), status: "awaiting-payment", offer: true, discounted: false },
    { createdAt: at("12-11"), status: "paid", offer: true, discounted: true },
    { createdAt: at("12-12"), status: "needs-review", offer: true, discounted: true },
    { createdAt: at("12-13"), status: "paid", offer: false, discounted: false },
    { createdAt: at("12-22"), status: "paid", offer: true, discounted: true },
  ];
  assert.deepEqual(offerOrders(orders, "2026-11-24", "2026-12-21", "America/New_York"), { started: 3, paid: 1 });
  assert.equal(offerOrders(null, "2026-11-24", "2026-12-21", "America/New_York"), null);

  const r = await buildReport(fakeGoogle(), { range: 28, segment: "people", orders, offer: { on: true, percent: 25 }, now: NOW });
  assert.deepEqual(r.offer.people.map((s) => [s.label, s.users, s.before]), [["Saw the offer", 9, 6], ["Took the offer", 3, 2], ["Closed it", 5, 4]]);
  assert.deepEqual([r.offer.on, r.offer.percent, r.offer.orders], [true, 25, { started: 3, paid: 1 }]);
  assert.ok(!r.funnel.some((s) => /offer/i.test(s.label)) && !r.actions.some((s) => /offer/i.test(s.label)), "the offer has its own card");
  assert.deepEqual(r.offer.places.map((p) => [p.label, p.saw, p.took, p.closed]), [["Site pages", 4, 1, 2], ["Blog articles", 3, 1, 2], ["Game creator", 1, 1, 0], ["After closing the checkout", 1, 0, 1]]);
  assert.deepEqual([r.funnel.at(-1).label, r.funnel.at(-1).users, r.offer.buyers], ["Paid", 2, { users: 1, before: 1 }], "Paid is every buyer; the offer's buyers are among them");

  const quiet = console.error;
  console.error = () => {};
  const partly = await buildReport(fakeGoogle({ broken: ["customEvent:variant+eventName", "orderCoupon"] }), { range: 28, segment: "people", orders, offer: { on: true, percent: 25 }, now: NOW });
  console.error = quiet;
  assert.deepEqual(partly.failed.sort(), ["buyers", "offerPlaces"]);
  assert.deepEqual([partly.offer.places, partly.offer.buyers, partly.offer.people[0].users, partly.funnel.at(-1).users], [null, null, 9, 2], "the rest of the card still shows");

  const off = await buildReport(fakeGoogle(), { range: 28, segment: "people", orders: [], now: NOW });
  assert.deepEqual([off.offer.on, off.offer.orders], [false, { started: 0, paid: 0 }]);
});

test("the live view has 30 minutes, oldest first", async () => {
  const l = await buildLive(fakeGoogle(), NOW);
  assert.equal(l.now, 4);
  assert.equal(l.minutes.length, 30);
  assert.equal(l.minutes[29], 2);
  assert.equal(l.minutes[5], 1);
  assert.deepEqual(l.actions, [{ name: "Clicked a Create button", count: 1 }]);
});

test("Google sign-in uses the saved approval, once", async () => {
  assert.equal(readCredentials("not json"), null);
  assert.equal(readCredentials(JSON.stringify({ client_id: "id", client_secret: "secret" })), null);
  const credentials = readCredentials(JSON.stringify({ client_id: "id", client_secret: "secret", refresh_token: "refresh", other: "x" }));
  let tokens = 0;
  const fetch = async (url, options) => {
    if (url.includes("oauth2")) {
      tokens++;
      assert.deepEqual(Object.fromEntries(options.body), { grant_type: "refresh_token", client_id: "id", client_secret: "secret", refresh_token: "refresh" });
      return Response.json({ access_token: "t", expires_in: 3600 });
    }
    assert.equal(options.headers.Authorization, "Bearer t");
    return Response.json({ dimensionHeaders: [{ name: "country" }], metricHeaders: [{ name: "sessions" }], rows: [{ dimensionValues: [{ value: "Canada" }], metricValues: [{ value: "3" }] }], metadata: { timeZone: "America/New_York" } });
  };
  const google = createGoogle({ credentials, propertyId: "1", site: "sc-domain:example.com", fetch });
  assert.deepEqual((await google.report({})).rows, [{ country: "Canada", sessions: 3 }]);
  await google.report({});
  assert.equal(tokens, 1);
});

test("a visitor-made source name such as __proto__ is only a name", async () => {
  const google = fakeGoogle();
  const report = google.report;
  google.report = async (body) => {
    const result = await report(body);
    if (body.dimensions?.[0]?.name === "sessionSource" && body.dimensions.length === 2) {
      result.rows.push({ sessionSource: "__proto__", sessionDefaultChannelGroup: "Referral", sessions: 2, engagedSessions: 1, userEngagementDuration: 10 });
    }
    return result;
  };
  const r = await buildReport(google, { range: 7, segment: "all", orders: [], now: NOW });
  assert.equal(r.sources.find((s) => s.name === "__proto__").sessions, 2);
  assert.equal({}.sessions, undefined);
});

test("connecting accepts only the answer to its own request, and asks for both read-only scopes", async () => {
  const client = { client_id: "id", client_secret: "secret" };
  const run = (answer, scope) => approve(client, {
    open: async (link) => {
      const url = new URL(link);
      assert.ok(SCOPES.every((s) => s.endsWith(".readonly")));
      assert.equal(url.searchParams.get("scope"), SCOPES.join(" "));
      const back = url.searchParams.get("redirect_uri");
      assert.match(back, /^http:\/\/127\.0\.0\.1:\d+$/);
      assert.equal((await fetch(`${back}/?code=stolen&state=wrong`)).status, 404);
      await (await fetch(`${back}/?${answer}&state=${url.searchParams.get("state")}`)).text();
    },
    fetch: async (_url, { body }) => {
      assert.equal(body.get("code"), "good");
      assert.ok(body.get("code_verifier").length >= 43);
      return Response.json({ refresh_token: "refresh", scope });
    },
  });
  assert.deepEqual(await run("code=good", SCOPES.join(" ")), { ...client, refresh_token: "refresh" });
  await assert.rejects(run("code=good", SCOPES[0]), /Both boxes/);
  await assert.rejects(run("error=access_denied", ""), /did not approve/);
});
