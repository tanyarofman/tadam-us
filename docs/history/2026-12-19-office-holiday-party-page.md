# 2026-12-19: Office holiday party page

The organic plan lists `/office-holiday-party-game/` among the first event pages; it was the one page the use-case session did not build.

## Done
- New entry `office` in `src/content/usecases.ts` and `src/pages/office-holiday-party-game.astro`, same template as the other event pages (Product and Offer schema, FAQPage, BreadcrumbList, game card with the Santa host, demo, facts table, price FAQ pulled from `src/config/pricing.ts`). Wizard tile `toast` (Office party).
- Copy is about the team and works for any holiday (end-of-year, Christmas, Hanukkah, summer), remote coworkers included. Sample questions are invented examples and labeled by the template. No prices in the copy, no real numbers, no dashes.
- Linked from the "Work and retirement" hub, the footer "Games by event" list, `llms.txt`, and (already prepared there) the related links of `/team-building-trivia/`.
- Template fix: "a anniversary game" became "an anniversary game" on `/anniversary-game/`, and the new page says "an office holiday party game".

## Checks
Build (112 pages), 70 tests, `npm run check:links` (0 orphans). Page: one h1, canonical, in the sitemap, no Hebrew, title 50 and description 149 characters, no console errors, no broken images.

## Open
Request Google indexing for the page (the daily quota is shared with the queued pages). Seasonal: refresh the page and `office-christmas-party-games` each October.
