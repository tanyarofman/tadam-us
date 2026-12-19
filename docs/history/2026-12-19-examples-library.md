# Examples library (2026-12-19)

Stream P0 "examples library" of Tanya's organic promotion plan (section 3). Branch `feat/examples-library`.

## What was built
- `/examples/` hub and eight pages: `/examples/wedding/`, `birthday/`, `retirement/`, `bachelorette/`, `bridal-shower/`, `bar-bat-mitzvah/`, `anniversary/`, `family-reunion/`.
- Data in `src/content/examples.ts` (all questions, scripts, FAQ). Templates: `src/components/pages/ExamplePage.astro` and `ExamplesHub.astro`. Routes: `src/pages/examples/`.
- Each page: 16 to 20 fictional example questions (labeled "Example scenario (not a real event):"), a sample host script, one table of question types, timing tips, CTA with the event link (`/create/?event=<id>`), a link to the planned use-case page, related blog articles, FAQPage and BreadcrumbList schema.
- Printable sheet: print CSS on the question list plus a "Print this sheet" button. No email gate, no PDF, no lead capture (needs a product decision).
- Sitemap: automatic (the @astrojs/sitemap integration), 9 new URLs.
- Prices come from `src/config/pricing.ts` (Basic and VIP lines on the event pages).

## Decisions and why
- Question types follow `docs/game-writing.md`: story, photo, movie (Movie Ghosts) and song. The pages say "mostly story questions" and give no caps or counts.
- No real titles, artists, brands or people in the questions.
- Bridal shower uses the `wedding` create event (there is no bridal shower tile; the blog does the same). Family reunion uses `family`, retirement `farewell`, bachelorette `bachelor`.
- Use-case links point at the planned URLs from the plan (`/wedding-trivia-game/`, `/birthday-trivia-game/`, `/retirement-party-game/`, `/bachelorette-party-game/`, `/bridal-shower-game/`, `/bar-bat-mitzvah-game/`, `/anniversary-game/`, `/family-reunion-game/`). They 404 until the use-case session merges.

## Open
- Bar and bat mitzvah: the blog article is hidden by Tanya's decision (2026-11-24). The example page is built anyway because the brief lists it. Remove `barBat` from `EXAMPLE_EVENTS` if it should stay hidden too.
- The hub is not linked from the nav or footer (another stream owns them). Link `/examples/` from there.
- Printable lead magnet (PDF for an email) is a product decision.
- Request indexing for the 9 new URLs after the merge.
