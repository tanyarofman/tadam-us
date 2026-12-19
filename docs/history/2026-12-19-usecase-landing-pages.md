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

## Added after Tanya's answers (same day)
- Event id choices approved. Age pages `/30th-`, `/40th-`, `/50th-`, `/60th-birthday-trivia-game/` (event `round-birthday`), cross-linked with the birthday page. Eight plus four llms.txt entries added (the age pages are mentioned on the birthday line).

## Open
- Not touched on purpose: footer, nav, homepage.
- After merge: request indexing for all twelve in Search Console and Bing, and add them to the indexing list in status.md. Not done: `/team-building-trivia/`, `/office-holiday-party-game/` (corporate session).

## Indexing (2026-12-19, after merge)
- Bing: all 12 pages submitted (12 URLs, success).
- Google (Search Console, the /u/0/ profile for tadamevents.com): requested `/wedding-trivia-game/` and `/birthday-trivia-game/`; the daily quota then ran out on `/bridal-shower-game/`.
- Queued for Google tomorrow, in this order: bridal shower, bachelorette, retirement, anniversary, family reunion, bar/bat mitzvah, then 30th, 40th, 50th, 60th birthday pages.
