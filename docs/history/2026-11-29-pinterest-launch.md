# Pinterest launch — 2026-11-29

Ilan approved proposal steps 1, 2 and 4, plus a weekly automation instead of a spreadsheet.

- Created ten public topic boards under https://www.pinterest.com/heytadam/_saved/ following Tanya's Notion proposal.
- Prepared 15 launch Pins: three variations each for Christmas trivia, Christmas family games, office Christmas games, New Year's Eve and Super Bowl party games. Copy is grounded in the published articles; all links have organic Pinterest UTM parameters.
- Added 45 generated, illustrated 2:3 article covers in public/pinterest. Source PNGs are 1024×1536; JPEG website derivatives use quality 90 for broad Pinterest compatibility. No real-person imagery is used.
- Added a progressively enhanced Save on Pinterest card to every article with a cover. It uses an ordinary Pinterest creation URL and absolute production article/image URLs, with no third-party script required on page load. Cards are lazy-loaded and retain click tracking attributes.
- Local publishing package: /Users/leibov/Documents/ChatGPT/Shtoot/output/pinterest/2026-11-29-launch/index.html. queue.json holds 15 ready Pins; publishing-ledger.json starts empty. No Pins have been published or scheduled during setup.
- Created active thread automation tadam-weekly-pinterest-publishing for Mondays at 09:00 Asia/Jerusalem, starting November 30. It schedules at most five Pins across the week, reconciles actual Pinterest state to avoid duplicates, and retains unscheduled work when blocked. It uses the launch queue first and then published articles. The automation depends on local Codex and browser availability.

Validation: Astro check has zero errors/warnings (one pre-existing hint); production build succeeds with 55 pages. All 45 generated article pages contain Save links with the expected canonical URL and existing cover asset. Artwork contact sheets inspected. Desktop and 390px mobile card layout visually checked in Chrome.

Website changes require PR review; not merged into main during this session. The repository instruction remains: merge only when Tanya asks.

