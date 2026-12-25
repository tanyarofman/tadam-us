// Connects /analytics to Google: opens Google's approval page (read-only), checks both sources, then saves the approval
// and the page's password in Netlify. Run by Tanya:  node tools/connect-analytics.mjs [client file].json
// Without a file name it takes the newest client_secret_*.json from Downloads or the Desktop.
// Nothing is saved unless both checks pass. No secret is printed. See docs/analytics.md.
import { execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { pathToFileURL } from "node:url";
import { createGoogle, SCOPES, TOKEN_URL } from "../netlify/lib/google-data.mjs";

function newestClientFile() {
  const files = ["Downloads", "Desktop"].map((f) => join(homedir(), f)).filter((dir) => existsSync(dir))
    .flatMap((dir) => readdirSync(dir).filter((name) => /^client_secret_.*\.json$/.test(name)).map((name) => join(dir, name)));
  return files.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
}

/** Google's sign-in for desktop apps: the answer comes back to this computer only (loopback address, state and PKCE). */
export async function approve(client, { open, fetch = globalThis.fetch, wait = 5 * 60_000 }) {
  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const server = createServer();
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const redirect_uri = `http://127.0.0.1:${server.address().port}`;
  let timer;
  try {
    const answer = new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("No approval arrived within 5 minutes. Nothing was saved.")), wait);
      server.on("request", (req, res) => {
        const query = new URL(req.url, redirect_uri).searchParams;
        if (query.get("state") !== state) return res.writeHead(404).end();
        res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", Connection: "close" }).end("Done. Go back to the terminal.");
        if (query.get("code")) resolve(query.get("code"));
        else reject(new Error("Google did not approve the access. Nothing was saved."));
      });
    });
    answer.catch(() => {});
    await open(`https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
      client_id: client.client_id, redirect_uri, response_type: "code", scope: SCOPES.join(" "), state,
      code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256",
      access_type: "offline", prompt: "consent select_account",
    })}`);
    const code = await answer;
    const res = await fetch(TOKEN_URL, {
      method: "POST",
      body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri, client_id: client.client_id, client_secret: client.client_secret, code_verifier: verifier }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`Google sign-in failed (HTTP ${res.status}). Nothing was saved.`);
    const token = await res.json();
    if (!SCOPES.every((scope) => token.scope?.split(" ").includes(scope))) throw new Error("Both boxes on Google's page must be ticked. Nothing was saved; run this again.");
    if (!token.refresh_token) throw new Error("Google sent no lasting approval. Nothing was saved; run this again.");
    return { client_id: client.client_id, client_secret: client.client_secret, refresh_token: token.refresh_token };
  } finally {
    clearTimeout(timer);
    server.close();
    server.closeAllConnections();
  }
}

// The Netlify command can sit under another Node version than the one this terminal uses.
function findNetlify() {
  const versions = join(homedir(), ".nvm/versions/node");
  const others = existsSync(versions) ? readdirSync(versions).map((v) => join(versions, v, "bin/netlify")).filter((f) => existsSync(f)) : [];
  for (const command of ["netlify", ...others]) {
    try {
      execFileSync(command, ["env:list", "--site", "tadam-us", "--context", "production", "--json"], { stdio: "pipe" });
      return command;
    } catch {
      // try the next one
    }
  }
  throw new Error("No Netlify command with access to tadam-us was found. Run `netlify login` first. Nothing was saved.");
}

async function main() {
  const file = process.argv[2] || newestClientFile();
  if (!file) throw new Error("No client_secret_*.json file in Downloads or on the Desktop.");
  const client = JSON.parse(readFileSync(file, "utf8")).installed;
  if (!client?.client_id || !client.client_secret) throw new Error("This is not a Google desktop client file.");
  const netlify = findNetlify(); // checked before anything is typed or approved
  // Asked first, so that nothing is left to type after the approval.
  const ask = createInterface({ input: process.stdin, output: process.stdout });
  const password = (await ask.question("Password for the page: ")).trim();
  ask.close();
  if (!password) throw new Error("A password is needed. Nothing was saved.");
  const credentials = await approve(client, {
    open: (url) => {
      console.log(`Approve in the browser, with the account that owns the site's Analytics. If no page opened, use this link:\n${url}\n`);
      try {
        execFileSync("open", [url], { stdio: "ignore" });
      } catch {
        // the link above is enough
      }
    },
  });
  const google = createGoogle({ credentials, propertyId: "565812876", site: "sc-domain:tadamevents.com" });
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
  if (!ok) throw new Error("Nothing was saved. Fix the line above (docs/analytics.md) and run this again.");
  for (const [name, value] of [
    ["GOOGLE_ANALYTICS_TOKEN", JSON.stringify(credentials)],
    ["ANALYTICS_PASSWORD", password],
    ["ANALYTICS_SESSION_SECRET", randomBytes(32).toString("hex")],
  ]) {
    try {
      execFileSync(netlify, ["env:set", name, value, "--site", "tadam-us", "--context", "production", "--secret", "--force"], { stdio: "pipe" });
    } catch {
      throw new Error(`Netlify did not save ${name}.`); // the original error would print the value
    }
    console.log(`✅ ${name} saved in Netlify`);
  }
  console.log("Done. It takes effect on the next deploy.");
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((error) => {
    console.error(`❌ ${error.message}`);
    process.exit(1);
  });
}
