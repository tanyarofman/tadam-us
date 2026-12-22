// Connects /analytics to Google: checks that the key can read both sources, then saves it and the password in Netlify.
// Run by Tanya, from the project folder:  node tools/connect-analytics.mjs ~/Downloads/<key file>.json
// Nothing is saved unless both checks pass. No secret is printed. See docs/analytics.md.
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { createGoogle, readAccount } from "../netlify/lib/google-data.mjs";

const account = readAccount(readFileSync(process.argv[2] || "", "utf8"));
if (!account) throw new Error("This is not a Google service account key file.");
console.log(`Service account: ${account.client_email}`);
const google = createGoogle({ account, propertyId: "565812876", site: "sc-domain:tadamevents.com" });
const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
let ok = true;
for (const [name, check] of [
  ["Google Analytics", () => google.report({ dateRanges: [{ startDate: "7daysAgo", endDate: "yesterday" }], metrics: [{ name: "sessions" }] })],
  ["Search Console", () => google.search({ startDate: day(10), endDate: day(3), dimensions: ["date"] })],
]) {
  try {
    await check();
    console.log(`✅ ${name}: connected`);
  } catch (error) {
    ok = false;
    console.log(`❌ ${name}: ${error.message}`);
  }
}
if (!ok) {
  console.log("Nothing was saved. Fix the line above (docs/analytics.md) and run this again.");
  process.exit(1);
}
const ask = createInterface({ input: process.stdin, output: process.stdout });
const password = (await ask.question("Password for the page: ")).trim();
ask.close();
if (!password) throw new Error("A password is needed. Nothing was saved.");
// Only the two fields that are used: the functions' environment has a small size limit.
for (const [name, value] of [
  ["GOOGLE_SERVICE_ACCOUNT_JSON", JSON.stringify(account)],
  ["ANALYTICS_PASSWORD", password],
  ["ANALYTICS_SESSION_SECRET", randomBytes(32).toString("hex")],
]) {
  try {
    execFileSync("netlify", ["env:set", name, value, "--site", "tadam-us", "--context", "production", "--secret", "--force"], { stdio: "pipe" });
  } catch {
    throw new Error(`Netlify did not save ${name}.`); // the original error would print the value
  }
  console.log(`✅ ${name} saved in Netlify`);
}
console.log("Done. It takes effect on the next deploy.");
