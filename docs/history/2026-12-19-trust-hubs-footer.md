# Trust, hubs, footer and measurement (2026-12-19)

Stream P0 "trust, hubs, hero, schema and measurement" of Tanya's organic plan (`Desktop/תוכנית קידום אורגני Tadam.md`, section 3). Five sibling sessions build the use-case, compare, examples and corporate pages and the off-site drafts in other branches.

## Done
- `/about/` (`src/pages/about.astro`): what Tadam is, how a game works, what we make, contact. Only facts already on the site. Organization (same `@id` as the homepage), AboutPage and BreadcrumbList schema; `sameAs` is the English Pinterest account. No names, bios, photos or numbers.
- Bylines: every article says "By the Tadam! team" (links to `/about/`); the BlogPosting `author` is the Organization with the About page URL. No people invented. If Tanya or Ilan want a named author, add `author` to the article schema and a bio on `/about/`.
- Event hubs: `/events/` and `/events/<weddings|birthdays|work|family-holidays|trivia-questions>/` (`src/config/hubs.ts`, `src/pages/events/`). Each hub lists its use-case pages, its blog articles and the demo. The article breadcrumb now links to its hub.
- Footer: columns "Games by event" (9 money pages), "Compare" (5 pages), "Party ideas" (hubs and popular articles), About and Examples in the Tadam! column.
- Homepage eyebrow above the H1: "Personalized live trivia game show for parties" (`copy.en.ts`, `hero.eyebrow`). H1 unchanged.
- `llms.txt` lists About and Events.
- Measurement: `docs/seo/utm.md`. Events already existed; added `page` to every event and `entry_*` (landing page and channel of the first visit) to `create_*` and `purchase`.
- `npm run check:links` (`scripts/check-links.mjs`): orphan articles and hub coverage. Found 7 orphans; each now has an inbound link from a related article (50th anniversary, baby shower, engagement ideas, music trivia, pub quiz, Super Bowl, Valentine's trivia). Re-run it after adding articles and add each new article to a hub in `src/config/hubs.ts`.

## Merge order
Links point at pages built in other branches, so this PR must merge after them, or those links 404 until they land: `/wedding-trivia-game/`, `/birthday-trivia-game/`, `/bar-bat-mitzvah-game/`, `/retirement-party-game/`, `/bachelorette-party-game/`, `/bridal-shower-game/`, `/family-reunion-game/`, `/anniversary-game/`, `/corporate-events/`, `/examples/`, `/compare/kahoot-alternative/`, `/compare/jackbox-alternative/`, `/compare/diy-trivia-vs-tadam/`, `/compare/hire-a-trivia-host/`. They are marked `pending: true` in `src/config/hubs.ts`. A possible conflict with the sibling branches: the footer copy in `copy.en.ts` and the "Pages" list in `llms.txt.ts`.

## Open questions for Tanya
1. About page: may we name the people behind Tadam (first names, roles, a photo, a two-line story)? Today the page says "the Tadam! team" only.
2. Real numbers (events, guests, countries) to put on About, if any. None are shown.
3. Which named author, if any, for the blog (the plan asks for bylines; a company byline is what we can support honestly).
4. GA4: register the new custom dimensions (`docs/seo/utm.md`).
5. A `bar-bat-mitzvah-game` hub is not a hub yet: `bar-mitzvah-attractions` is still a hidden draft, so that page sits under "Family and holidays". `st-patricks-day-trivia-questions` joins the holidays hub when published.
