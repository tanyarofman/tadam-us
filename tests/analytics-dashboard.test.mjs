import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, createVerify } from "node:crypto";
import { allowAttempt, makeSession, MAX_PER_ADDRESS, MAX_TOTAL, readCookie, samePassword, sessionCookie, validSession } from "../netlify/lib/analytics-auth.mjs";
import { buildLive, buildReport, orderCounts, segmentFilter } from "../netlify/lib/analytics-report.mjs";
import { createGoogle, readAccount } from "../netlify/lib/google-data.mjs";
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
  assert.deepEqual(r.ai.map((s) => s.name), ["chatgpt.com"]);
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

test("the live view has 30 minutes, oldest first", async () => {
  const l = await buildLive(fakeGoogle(), NOW);
  assert.equal(l.now, 4);
  assert.equal(l.minutes.length, 30);
  assert.equal(l.minutes[29], 2);
  assert.equal(l.minutes[5], 1);
  assert.deepEqual(l.actions, [{ name: "Clicked a Create button", count: 1 }]);
});

test("Google sign-in uses a signed request, once", async () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
  assert.equal(readAccount("not json"), null);
  const account = readAccount(JSON.stringify({ client_email: "robot@example.com", private_key: privateKey }));
  let tokens = 0;
  const fetch = async (url, options) => {
    if (url.includes("oauth2")) {
      tokens++;
      const [head, claim, signature] = options.body.get("assertion").split(".");
      assert.ok(createVerify("RSA-SHA256").update(`${head}.${claim}`).verify(publicKey, signature, "base64url"));
      return Response.json({ access_token: "t", expires_in: 3600 });
    }
    assert.equal(options.headers.Authorization, "Bearer t");
    return Response.json({ dimensionHeaders: [{ name: "country" }], metricHeaders: [{ name: "sessions" }], rows: [{ dimensionValues: [{ value: "Canada" }], metricValues: [{ value: "3" }] }], metadata: { timeZone: "America/New_York" } });
  };
  const google = createGoogle({ account, propertyId: "1", site: "sc-domain:example.com", fetch });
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
