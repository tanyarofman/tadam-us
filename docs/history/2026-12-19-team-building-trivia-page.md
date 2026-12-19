# /team-building-trivia/ B2B landing page (2026-12-19)

Stream P1 B2B of Tanya's organic plan (`Desktop/תוכנית קידום אורגני Tadam.md`, section 3).

## Decisions
- **Primary URL: `/team-building-trivia/`.** Saved DataForSEO data (US): "team building trivia" about 110 a month (CPC $3 to $5); "corporate event ideas" 390 but it is an ideas intent the blog already serves; no "corporate trivia" or "corporate event trivia" phrase has volume. `/team-building-trivia/` is not built, so there is nothing to redirect. Revisit if the work-event articles show demand for a company page.
- **Positioning:** remote and hybrid work events are a target again (reversed 2026-12-10, see `2026-12-10-remote-play-and-long-tail.md`). The page says it works on Zoom, Google Meet and Teams, as Tanya confirmed.
- Built on `LandingPage.astro` (demos, FAQPage and BreadcrumbList schema, game card). Prices read from `src/config/pricing.ts`. Linked to the five work articles, `/party-trivia-game/` and the Jackbox/Kahoot comparison.
- Sibling pages (office holiday party, retirement, anniversary, Kahoot and Jackbox alternatives, `/examples/`) appear in a "Where to go next" list only when their file exists at build time, so nothing 404s whichever PR merges first.
- Added to `llms.txt`; the sitemap is automatic.

## Not claimed (no proof in the product or legal pages)
Invoices, purchase orders, security certifications, company data agreements, bulk packages above 600, sales calls, any customer, logo, number or review. The page says: self-serve checkout via Paddle; for anything else email hey@tadamevents.com before buying. Privacy wording reuses `/privacy` (nickname only, content deleted after 30 or 120 days, no sensitive data).

## Tanya's answers (2026-12-19) and what changed
1. Business use: still personal use, it's for a company's internal teams, nothing is resold. No lawyer or terms change needed. The page says "made for your own people".
2. Paddle's receipt is enough for companies; no purchase order or invoice path.
3. Same price for everyone; no bulk package or custom quote.
4. Email only for now.
5. No security or privacy extras (SSO, DPA) needed now.
6. 100 and 600 are players at once.
7. No real company usage, quote or logo yet.
8. Yes to links from the work articles (done: team-trivia-for-work, all-hands, virtual-trivia, office Christmas, team-building activities, virtual team building and retirement point to the page). The footer link belongs to PR 138 (it points to `/team-building-trivia/`; must change to `/team-building-trivia/`).
- Redesign: the body now has its own "work" look (fact strip, five use-case cards, two plan cards) instead of the party-page table layout. The hero and demo block are shared with the other landing pages.
