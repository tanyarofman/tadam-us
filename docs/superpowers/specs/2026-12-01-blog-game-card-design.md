# Blog game card: design (approved by Tanya, 2026-12-01)

## Why
Search Console (Nov 23 to 28) shows the blog brings all organic traffic, but no article links to `/create`: the end box sent readers to the homepage demo or email, and Tadam was one ad-like paragraph at the end. Goal: a reader who finds an article should finish it wanting to make their own game, without hurting the rankings (the article stays a helpful list first).

## Approaches
- A. Template only: one generic card in every article. Fast, but generic.
- B. Rewrite each article's Tadam section. Persuasive, slow.
- **C. Both (picked by Tanya):** the template card in every article now, with an event-specific card (host, question, answers) for the best-ranking articles first, then section rewrites.

## What gets built (part 1, this PR)
- **Game card after the 3rd H2** of every article, looking like the real game screen: a host on a 16:9 studio stage (Tadam logo top right, "Question 3 of 8" top left, timer bar), the question in yellow and four white answer pills. The reader picks an answer; only then the right one turns green (a wrong pick pink) and a speech bubble from the host appears. On phones the answers sit below the screen, like the guests' phones. Under the screen: "Your stories. Their game.", "Watch the demo" (opens the existing demo popup in place) and a glowing "Create your game" buzzer button to `/create`.
- **Per-article content** in the article frontmatter (`gameCard`: host, question, 4 answers, correct answer, bubble). Articles without one get a default for their category.
- **End box** becomes "Make the party about …" with three picture steps (stories, host, play) that slide in once and light up on hover (no jumping), "Create your game" as the main button, demo next to it, email as a small link.
- Everything aligns to one left edge. No prices (blog rule). No star rating (the 5/5 belongs to the homepage reviews).
- Analytics: `cta_create_click` with source `article:<slug>:card|end`, `blog_game_answer` when a reader answers, demo opens keep `demo_modal_open`.

## First articles (best organic signals)
pass-the-parcel-tasks (UK spelling, Goldie), friendsgiving-games (Ray), general-knowledge-trivia-questions (Ethan), graduation-party-games (Lily), sweet-16-party-ideas (Nora).

## Builder's calls
- Placement: the card is rendered after the article body and moved before the 4th H2 by an inline script right after it (no visible jump; without JS it stays after the article).
- Host stage images: the 16:9 studio frames Tanya supplied, saved as WebP in `public/blog-hosts/`.

## Later (part 2)
Rewrite the Tadam paragraph of the first articles into a real section (headings shown to Tanya first), then the next batch chosen from Search Console.
