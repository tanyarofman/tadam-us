# 2026-12-19: Organic plan merged, then a first QA pass

## What happened
Tanya's organic promotion plan was split into sessions (use-case pages, compare pages, examples, corporate page, trust hubs, off-site kit). Tanya asked for all of them to be merged; PRs 136, 140, 135, 137, 139 and 138 went in that order, with conflicts in `docs/seo/status.md`, `llms.txt.ts` and one blog article resolved by hand. Follow-ups by the sessions: PR 141 (indexing note), 142 (off-site decisions), 144 (post-event email).

## Decisions (Tanya, 2026-12-19)
- No commission, discount, referral code or reward. Every game costs the same.
- Posts go out from Tanya's own account with the disclosure "I'm on the Tadam team".
- Guest loop: only the post-event thank-you email was approved. No end-screen QR, no referral code.
- No separate business sale: an individual buys through Paddle, and some events are company events. PR 143 changes section 7 of `/terms` to allow that (waits for her merge).

## Mistake and fix
A merge of PR 139 pushed `docs/seo/status.md` with conflict markers (the `sed -i` call failed on macOS and the chain went on). Docs only, fixed in the PR 138 merge, and `git grep` for markers on `main` is clean.

## QA pass (local build, 111 pages)
- `npm test` 70/70, `npm run check:links`: 0 orphans, 0 articles outside a hub.
- All 28 new pages: one h1, a canonical URL, listed in the sitemap, no Hebrew, no en or em dashes in visible text.
- Fixed: `/bar-bat-mitzvah-game/` linked twice to the hidden blog article `bar-mitzvah-attractions` (a 302 to `/blog/`). Both links removed.
- Mobile check (375px, 20 pages): no horizontal page overflow, no broken images. Fixed: the comparison tables (compare, use-case and example pages) were 450px wide in a 343px column, so the Tadam! column was cut off. Narrower cells under 600px now fit both columns. `/compare/jackbox-kahoot/` has four columns and still scrolls sideways (older page, left as is).
- Not done: the print layout of `/examples/` was only checked in the CSS (`@media print` hides header and footer), not printed.

## Open
Tanya: merge PR 143; `/about/` names and photos; blog byline; keep or hide the bar/bat mitzvah pages; two tables per compare page versus the one-table blog rule; press bio title; a German section. Later: test send and switch for the post-event email, Netlify variables for PR 77, the lawyer review, indexing of the queued pages.
