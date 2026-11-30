# Brief: tighten blog articles and place the game card (2026-12-01)

Repository: /Users/tanyarofman/projects/tadam-us/.claude/worktrees/tadam-us-site-work-22060b (an Astro site; articles are Markdown in `src/content/blog/<slug>.md`). Work only in the article files you are given. Do not commit, do not touch any other file, do not run git commands that change state.

## Goal (from Tanya, the owner)
1. **Shorten each article a bit, without losing anything that came from the SEO work.** Readers find the articles long. Aim for roughly 15 to 25% fewer words in the body, by tightening, never by removing content that matters.
2. **Place the interactive game card well.** Every article has a "try one question" game card that appears right after a chosen H2 section. Add the frontmatter field `gameCardAfter: <n>` (the card appears right after the nth `## ` section). Today it is after section 3, which on long articles is far down. Pick the spot where a reader actually sees it: usually after the first section that ends roughly 300 to 700 words into the article, and never later than section 3. Prefer the end of a section that naturally leads into a personal game (trivia about the guest of honor, "how well do you know" games, stories, memories) when one is early enough. Put the line right after the `gameCard:` block (just before `faq:`).

## What must NOT change (a checker enforces this)
- The whole frontmatter (title, seoTitle, description, targetKeyword, answer, faq, gameCard), except adding `gameCardAfter`.
- Every `## ` H2 and `### ` H3, word for word and in order.
- The **capsule**: the first paragraph right under each H2 (the 2-sentence answer). Leave it word for word.
- The table (word for word).
- The "Example scenario (not a real event)" quote block (lines starting with `>`).
- Every link: same targets, same count (internal like `/blog/...`, `/`, `/#demo`, `/party-trivia-game/`, and external sources). You may reword the text around a link, but the link and its anchor phrase should stay meaningful.
- Every bold label (`**Campus trivia.**` and similar) and the number of list items in each section. Lists of questions, games or ideas keep every item: the titles promise counts ("25 games", "100 questions").
- The target keyword (`targetKeyword` in the frontmatter) must not appear fewer times in the body than before.

## What you may tighten
- Wordy intros and the paragraphs after the capsule: cut repetition, filler, throat-clearing, things said twice.
- Long descriptions after a bold label in lists: make them shorter and punchier, keep the useful detail (how to play, what you need).
- The Tadam paragraph near the end may be trimmed slightly but keep its links and its meaning.
- Never invent facts, stories or quotes. Never add prices.

## Style rules
- American English, readers addressed as "you", plain and warm. **Exception:** `christmas-quiz-questions`, `mr-and-mrs-quiz-questions`, `hen-party-games`, `stag-do-ideas`, `pub-quiz-questions` and `pass-the-parcel-tasks` use British spelling and UK terms.
- No em-dashes or en-dashes anywhere.

## Check every article before you report
From the repository root:
- `python3 tools/seo/compare_article_seo.py <slug> ...` must print OK for each (it compares with the last commit and prints words before -> after).
- `python3 tools/seo/check_articles.py <slug> ...` must have no new problems. "bad link /party-trivia-game/" is a known checker gap: ignore it.
If a check fails, fix the article, don't weaken anything.

## Report back (short)
One line per article: slug, words before -> after, gameCardAfter value and the one-phrase reason (e.g. "after the trivia-about-the-grad section, ~450 words in"). Mention anything you could not shorten and why.
