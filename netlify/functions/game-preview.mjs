// POST /api/game-preview: the game creator (/create) asks for the first three questions of the game, written from the
// stories typed so far, and shows them before the payment step (src/scripts/create.ts, "preview").
//
// The stories go to Anthropic's Claude API and nowhere else; nothing is stored here except counters and the finished
// questions (Netlify Blobs, store "previews" on production and "previews-test" elsewhere).
//
// Needs ANTHROPIC_API_KEY in the Netlify project's environment variables. Without it (or when the call fails, is
// refused, or a limit is reached) the answer is { ok: false } and the wizard carries on to payment without a preview.
//
// Cost limits, all per calendar day (UTC) unless noted:
//   - one draft (the browser's random draft id): PER_DRAFT generations in total, then the last result is returned
//   - one IP address: PER_IP generations
//   - the whole site: PER_DAY generations (PREVIEW_DAILY_LIMIT overrides it)
import { createHash } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { getStore } from "@netlify/blobs";
import { readRequest, readQuestions, SYSTEM, SCHEMA, userMessage } from "../lib/preview.mjs";

const MODEL = "claude-opus-5-5";
const PER_DRAFT = 2;
const PER_IP = 8;
const PER_DAY = 150;

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const sha = (s) => createHash("sha256").update(s).digest("hex");

/** Adds one to a counter and returns the new value. Not atomic: two requests at the same instant can both pass, which is fine for a cost cap. */
async function bump(store, key) {
  const n = Number((await store.get(key)) || 0) + 1;
  await store.set(key, String(n));
  return n;
}

export default async (req, context) => {
  if (req.method !== "POST") return json(405, { ok: false, error: "method" });
  if (Number(req.headers.get("content-length") || 0) > 60_000) return json(413, { ok: false, error: "size" });
  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { ok: false, error: "body" });
  }
  const input = readRequest(body);
  if (input.error) return json(400, { ok: false, error: input.error });
  if (!process.env.ANTHROPIC_API_KEY) return json(503, { ok: false, error: "unavailable" });

  const store = getStore({ name: context?.deploy?.context === "production" ? "previews" : "previews-test", consistency: "strong" });
  const day = new Date().toISOString().slice(0, 10);
  const draftKey = `draft/${sha(input.draft)}`;
  // what the stories looked like when the questions were written: the same stories get the same questions back
  const fingerprint = sha(JSON.stringify([input.name, input.stories]));

  const saved = await store.get(draftKey, { type: "json" });
  if (saved?.fingerprint === fingerprint && saved.questions?.length) return json(200, { ok: true, questions: saved.questions });
  if ((saved?.count || 0) >= PER_DRAFT) {
    return saved?.questions?.length ? json(200, { ok: true, questions: saved.questions, stale: true }) : json(429, { ok: false, error: "limit" });
  }
  const ip = context?.ip || req.headers.get("x-nf-client-connection-ip") || "unknown";
  const dayLimit = Number(process.env.PREVIEW_DAILY_LIMIT) || PER_DAY;
  if (Number((await store.get(`day/${day}`)) || 0) >= dayLimit) return json(429, { ok: false, error: "limit" });
  if ((await bump(store, `ip/${day}/${sha(ip)}`)) > PER_IP) return json(429, { ok: false, error: "limit" });
  await bump(store, `day/${day}`);
  await store.setJSON(draftKey, { ...(saved || {}), count: (saved?.count || 0) + 1 });

  let questions = [];
  try {
    const client = new Anthropic({ timeout: 22_000, maxRetries: 0 });
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      // if the model declines a request, the API retries it once on a fallback model inside the same call
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      // a short, bounded writing task that a visitor is waiting on: low effort keeps it quick
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: SYSTEM,
      messages: [{ role: "user", content: userMessage(input) }],
    });
    if (response.stop_reason === "refusal" || response.stop_reason === "max_tokens") {
      console.warn("game-preview: no result,", response.stop_reason, response.stop_details?.category || "");
      return json(200, { ok: false, error: "unavailable" });
    }
    const text = response.content.find((b) => b.type === "text")?.text || "";
    questions = readQuestions(JSON.parse(text), input.stories);
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) console.warn("game-preview: rate limited");
    else if (error instanceof Anthropic.AuthenticationError) console.error("game-preview: ANTHROPIC_API_KEY was rejected");
    else if (error instanceof Anthropic.APIError) console.error("game-preview: API error", error.status, error.message);
    else console.error("game-preview:", error?.message || error);
    return json(200, { ok: false, error: "unavailable" });
  }
  // the stories did not hold enough facts: the wizard asks for one more story instead
  if (questions.length < 2) return json(200, { ok: false, error: "short" });

  await store.setJSON(draftKey, { count: (saved?.count || 0) + 1, fingerprint, questions, at: new Date().toISOString() });
  return json(200, { ok: true, questions });
};

export const config = { path: "/api/game-preview" };
