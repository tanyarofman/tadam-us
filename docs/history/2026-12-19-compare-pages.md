# Comparison pages (2026-12-19)

Stream P0 of Tanya's organic promotion plan (`Desktop/תוכנית קידום אורגני Tadam.md`, section 3): five comparison pages next to `/compare/jackbox-kahoot/`.

## Done
- `/compare/kahoot-alternative/` (with a weddings and parties section), `/compare/jackbox-alternative/`, `/compare/mentimeter-slido/` (one page: same buyer, same comparison), `/compare/diy-trivia-vs-tadam/`, `/compare/hire-a-trivia-host/`.
- All use `LandingPage.astro` (FAQPage, BreadcrumbList, Create yours CTA, demos) unchanged. New shared `src/components/landing/TadamPrice.astro` reads `src/config/pricing.ts`.
- Added to the sitemap automatically (Astro sitemap) and to `llms.txt`.

## Decisions
- Competitor facts were read on their official sites on 2026-12-19 (`docs/seo/sources.md`). No competitor prices are quoted: Kahoot has a holiday offer and its own pages disagree on a monthly price, Jackbox lists none, Slido's pricing page did not render. Only stable limits (Kahoot Go 10 participants, Jackbox 1 to 8 players, Mentimeter 50 participants a month) are used.
- Tadam's price is framed as a produced, hosted experience, not a per-question price.
- No hire-cost figures on the hire-a-host page (they vary by city and host).

## Open
- Not changed (other sessions): footer, nav, homepage, use-case pages. Those should link to the new pages.
- After merge: request indexing for the five URLs in Google and Bing; re-check competitor facts every few months.
