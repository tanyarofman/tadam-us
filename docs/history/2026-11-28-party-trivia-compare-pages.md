# Party trivia game and comparison pages, November 28, 2026

Tanya approved a product page for people searching for a tool, a comparison with Kahoot and Jackbox, and about $0.10 of DataForSEO to check intent first.

## Research (US, $0.10, balance $37.15 to $37.05)
- "trivia maker" and "trivia game maker" (3,600 each) rank free AI quiz builders (Jotform, makeform, triviamaker). A paid one-event game is a poor fit, so it is mentioned on the page but not targeted.
- Targeted instead: "party trivia game" (2,900, high competition) and "how to make a trivia game" (720 + 390 + 390 across phrasings).
- "games like jackbox" (1,000) and "jackbox alternative" (110) are party hosts, a good fit. "games like kahoot" (2,400) and "kahoot alternative" (210) are mostly teachers.
- The exact-fit phrases (personalized or custom trivia game, game show for parties) have 10 to 170 searches.
- Data: `docs/seo/data/*trivia-maker*`.

## Decisions (Tanya)
- Product page at `/party-trivia-game/` instead of `/trivia-maker/`. Comparison at `/compare/jackbox-kahoot/`, Jackbox first.
- Honest and generous comparison: "Kahoot and Jackbox are great for general game nights. Tadam is for when the game should be about the people you're celebrating." Names only to compare, no logos, no prices, no hint of a partnership.

## Build
- New frame `src/components/pages/LandingPage.astro`: H1, answer box, body, demo cards (from `copy.demos`), Create yours, FAQ with FAQPage schema, WebPage and breadcrumb schema.
- Competitor facts checked on kahoot.com and jackboxgames.com on 2026-11-28 and logged in `docs/seo/sources.md`. Jackbox's site doesn't say who writes the prompts, so the page only says the games are "original" and "ready-made".
- The `[Tadam!](/)` link in six articles now points to `/party-trivia-game/` (link counts unchanged): how well do you know me, newlywed game, team trivia, bridal shower trivia, family trivia, 40th birthday.
- Footer "Tadam!" column and `llms.txt` link both pages.
- Design references: scrolltide.co (numbered 01/02/03 steps, a single primary action in the hero, a short closing CTA). cta.gallery and styles.refero.design gave nothing for a highlighted comparison column, so the Tadam column uses the brand yellow.

## Open
- After merge: Request indexing for both URLs in Search Console.
- Re-check competitor facts if either product changes.
- Homepage FAQ "How is Tadam different from Kahoot or Jackbox?" links to the comparison (Tanya, 2026-11-28). Merged at Tanya's request.
