# 2026-12-01: blog game card and the first Search Console read

## What happened
- Tanya asked for insights from the blog and organic search, and which pages are not indexed. Search Console (Nov 23 to 28): 11 clicks, 1,740 impressions, average position 50; details in `docs/seo/status.md`.
- Live URL inspection of all 51 sitemap pages: 49 on Google. Not yet: `/blog/stag-do-ideas/` and `/compare/jackbox-kahoot/`. Search Console's recent inspections show both were typed without the trailing slash (a redirect). Tanya's request quota was used up; request again with the slash.
- The Pages report (dated 2026-11-27) still listed 15 not indexed; 5 are the intended redirects and most others were indexed by then. Use live URL inspection, not that report.

## Decisions (Tanya)
- Approach C: a game card in every article now, event-specific cards for the best-ranking articles first, then rewrite their Tadam sections.
- The card must look like the real game: a host on the studio stage, question and answer pills, less text. The reader picks first; the host's bubble appears only after. "Create your game" must stand out (glow, shine, buzzer press). The end box steps must not jump on hover. Everything aligns to one left edge. Use the real logo (`tadam-logo-navigation.webp`).
- First five articles: pass the parcel (Goldie), friendsgiving (Ray), general knowledge trivia (Ethan), graduation (Lily), sweet 16 (Nora).

## Calls made in the build
- No star rating in the card (the 5/5 belongs to the homepage review markup).
- The demo popup code loads only on the first demo click (it pulls in the homepage scroll library).
- `public/people/custom-host-strip.webp` looks like real famous actors; not used in the blog. Check where else it appears.

## Open
- Request indexing for the two pages above.
- Part 2: rewrite the Tadam paragraph of the five articles into a real section (show Tanya the headings first).
- Done in the same PR (Tanya approved): second batch of six cards, 60th birthday (Ethan), how well do you know me (Nora), Hanukkah games (Ethan, blue stage), 30th birthday (Ray), 50th anniversary (Lily), Christmas trivia (Goldie). Keep questions free of hyphens and abbreviations like "a.m.": they break across lines on the screen.
- Tanya: don't merge until every article has its own card with varied hosts; she will review the whole PR and then decide the next changes (some articles are very long, so the card comes late; she wants to think about placement). Done: cards for the remaining 34 articles. Every published article already had its Pinterest image and Save box.
- New hosts for variety: Santa (Christmas articles), the superhero (family and kids) and the older woman (milestone birthdays, bridal trivia, Mr and Mrs, rehearsal dinner). Their 16:9 frames are composites of the homepage portraits (`tools/brand/blog-host-stage.mjs`), not new art. On the superhero's yellow stage the question text is white.
