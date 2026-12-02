# 2026-12-02: organic growth report and the fixes that followed

## What happened
- Tanya asked for the organic search status, insights and the metrics to track. Data read live from Search Console (to Nov 30), GA4 (to Dec 1) and Bing Webmaster (no data yet). Numbers: `docs/seo/status.md`, "Organic snapshot, read 2026-12-02".
- Headline: 22 clicks and 3,750 impressions in the first week, average position 50.8; birthdays and team building lead; the UK has the best CTR; nothing connected search to purchases.

## Decisions (Tanya)
- **There have been no real purchases.** Every purchase-funnel event in GA4 up to 2026-12-02 is our own testing; leave them out of every calculation.
- Do all the recommended fixes, in priority order, one by one.

## Done
1. PR #113 `feat/organic-attribution`: order field `source` (first and last entry point, stored under the cookie-banner consent rule), "Source" in the team's order email, GA4 `purchase` with the amount, privacy page row for `tadam-src`.
2. Request indexing: not needed. `/blog/stag-do-ideas/` and `/compare/jackbox-kahoot/` were already "URL is on Google", so all 51 sitemap pages are indexed.
3. GA4 key events: `create_start` and `create_order_submit` marked (`cta_create_click` and `purchase` already were). `blog_game_answer` can be marked only after GA4 has received it once: Admin, Events, Recent events, star.
4. PR #114 `feat/birthday-seo-push`: new search titles and descriptions for the 60th, 40th, 30th and sweet 16 articles; a "Party ideas" footer column on every page; links to sweet 16 (from graduation) and the 60th (from the 80th).
5. PR #115 `fix/missing-page-redirects`: `/demo` and `/harry-potter-demo` to `/#demos`, `/create.` to `/create/`. The other "Page Not Found" views were our own tests. The Harry Potter demo exists on Base44 but is not an approved demo exception, so it is not proxied.

## Open
- PR #113: one sandbox purchase on its deploy preview to see `purchase` in GA4 DebugView and the Source line in the order email.
- "Made with Tadam" on the guests' end screen: the game runs on Base44 (`tadam.base44.app`), so Ilan adds it there. Suggested link: `https://tadamevents.com/?utm_source=game&utm_medium=guest_phone&utm_campaign=end_screen` (the attribution in PR #113 records it).
- Remote play: Ilan to test one game over Zoom (host screen shared, guests join on their phones by scanning the QR from the shared screen). If it works, team building becomes a B2B landing page and the virtual team building article can say so.
- Next read of Search Console: mid-December, compare with the 2026-12-02 snapshot (impressions per day, queries in the top 10 and 20, the four birthday articles).
