# /team-building-trivia/ B2B landing page (2026-12-19)

Stream P1 B2B of Tanya's organic plan (`Desktop/תוכנית קידום אורגני Tadam.md`, section 3).

## Decisions
- **Primary URL: `/team-building-trivia/`.** Saved DataForSEO data (US): "team building trivia" about 110 a month (CPC $3 to $5); "corporate event ideas" 390 but it is an ideas intent the blog already serves; no "corporate trivia" or "corporate event trivia" phrase has volume. `/corporate-events/` is not built, so there is nothing to redirect. Revisit if the work-event articles show demand for a company page.
- **Positioning:** remote and hybrid work events are a target again (reversed 2026-12-10, see `2026-12-10-remote-play-and-long-tail.md`). The page says it works on Zoom, Google Meet and Teams, as Tanya confirmed.
- Built on `LandingPage.astro` (demos, FAQPage and BreadcrumbList schema, game card). Prices read from `src/config/pricing.ts`. Linked to the five work articles, `/party-trivia-game/` and the Jackbox/Kahoot comparison.
- Sibling pages (office holiday party, retirement, anniversary, Kahoot and Jackbox alternatives, `/examples/`) appear in a "Where to go next" list only when their file exists at build time, so nothing 404s whichever PR merges first.
- Added to `llms.txt`; the sitemap is automatic.

## Not claimed (no proof in the product or legal pages)
Invoices, purchase orders, security certifications, company data agreements, bulk packages above 600, sales calls, any customer, logo, number or review. The page says: self-serve checkout via Paddle; for anything else email hey@tadamevents.com before buying. Privacy wording reuses `/privacy` (nickname only, content deleted after 30 or 120 days, no sensitive data).

## Open questions for Tanya and Ilan
1. **Terms say "personal, non-commercial use"** (section 7). A company buying for a team event may not fit. Allow business use? If yes, the terms need a change (lawyer review pending anyway).
2. Invoices or purchase orders: does Paddle's receipt satisfy companies, or do we need a manual path?
3. More than 600 participants: a bigger package, or custom quote by email?
4. Sales or demo calls: who answers, or stay email only?
5. Security or privacy facts companies ask for (SSO, retention proof, DPA): none exist; the AI processor list in `/privacy` still has TODOs from Ilan.
6. Is 100 or 600 a concurrent or total limit? The page says "up to".
7. Any real company usage, quote or logo with permission, for the trust section.
8. Internal links from the five work articles and the footer to this page were not added (not in this brief).
