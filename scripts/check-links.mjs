#!/usr/bin/env node
/**
 * Internal link check for the blog: `npm run check:links`.
 *  1. Orphans: published articles that no OTHER article links to (inbound links from the prose).
 *  2. Hubs: published articles that are in no event hub (src/config/hubs.ts), and hub slugs that do not exist.
 * Prints the least-linked articles first. Exit code 1 only for hub problems (a missing article is a build bug);
 * orphans are reported, not failed, so the list can be worked down. Use --strict to fail on orphans too.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "src/content/blog");
const files = readdirSync(dir).filter((f) => f.endsWith(".md"));
const articles = new Map();
for (const f of files) {
  const text = readFileSync(join(dir, f), "utf8");
  if (/^draft:\s*true/m.test(text)) continue;
  articles.set(f.replace(/\.md$/, ""), text);
}

const inbound = new Map([...articles.keys()].map((s) => [s, new Set()]));
for (const [from, text] of articles) {
  for (const m of text.matchAll(/\/blog\/([a-z0-9-]+)\/?/g)) {
    const to = m[1];
    if (to !== from && inbound.has(to)) inbound.get(to).add(from);
  }
}

const hubsSrc = readFileSync(join(root, "src/config/hubs.ts"), "utf8");
const hubsArticleBlock = [...hubsSrc.matchAll(/articles:\s*\[([\s\S]*?)\]/g)].flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
const inHub = new Set(hubsArticleBlock);

const rows = [...inbound].map(([slug, set]) => ({ slug, n: set.size })).sort((a, b) => a.n - b.n || a.slug.localeCompare(b.slug));
const orphans = rows.filter((r) => r.n === 0);
console.log(`${articles.size} published articles. Inbound links from other articles (lowest first):`);
for (const r of rows.slice(0, 15)) console.log(`  ${String(r.n).padStart(2)}  ${r.slug}`);
console.log(`\nOrphans (no other article links to them): ${orphans.length}`);
for (const r of orphans) console.log(`  - ${r.slug}`);

const notInHub = [...articles.keys()].filter((s) => !inHub.has(s));
const unknown = hubsArticleBlock.filter((s) => !articles.has(s));
console.log(`\nIn no hub: ${notInHub.length}`);
for (const s of notInHub) console.log(`  - ${s}`);
console.log(`Hub slugs with no article: ${unknown.length}`);
for (const s of unknown) console.log(`  - ${s}`);

const strict = process.argv.includes("--strict");
process.exit(notInHub.length || unknown.length || (strict && orphans.length) ? 1 : 0);
