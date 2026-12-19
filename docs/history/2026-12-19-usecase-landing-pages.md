# Event landing pages (2026-12-19)

Stream P0 of Tanya's organic promotion plan: commercial pages per event, one reusable template.

## Built
- Template `src/components/pages/UseCasePage.astro`, content in `src/content/usecases.ts`, eight thin pages in `src/pages/`:
  `/wedding-trivia-game/`, `/birthday-trivia-game/`, `/bar-bat-mitzvah-game/`, `/retirement-party-game/`, `/bachelorette-party-game/` (with a British-spelling hen party section), `/bridal-shower-game/`, `/family-reunion-game/`, `/anniversary-game/`.
- Each page: keyword H1 and answer box, the dead-moment problem, 3 steps, the 3 existing demo cards, 7 labeled made-up sample questions, one facts table (price, length, guests, questions, no app, delivery, link life, refunds), blog links, a link to the Jackbox/Kahoot comparison, "Create yours" with `/create/?event=<id>`, FAQ.
- Schema: WebPage, BreadcrumbList, Product with Basic and VIP offers, FAQPage. All numbers come from `src/config/pricing.ts`.
- Sitemap: automatic (`@astrojs/sitemap`), all eight pages appear.

## Decisions
- Standalone template instead of extending `LandingPage.astro`, because other sessions work near it; the CSS is duplicated on purpose.
- Event ids: bridal shower uses `wedding` (as the blog does), family reunion uses `family` (the blog uses the class reunion tile), retirement uses `farewell`.
- No price in the intro copy outside the table, the CTA ("From $99") and FAQ, all from pricing.ts.

## Open
- Not touched on purpose: footer, nav, homepage, `llms.txt.ts` (add the eight pages there once the hubs session lands its footer work).
- Add the pages to the indexing list in status.md after merge. Not done: age pages (30th to 60th) and `/team-building-trivia/`, `/office-holiday-party-game/` (corporate session).
