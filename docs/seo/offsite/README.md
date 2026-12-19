# Off-site promotion kit (drafts for Tanya)

Prepared 2026-12-19 from Tanya's organic promotion plan (sections 4 to 8). **Everything here is a draft.** Nothing has been posted, no account was created, no one was contacted. Tanya (or Ilan) posts under a real name and checks each community's current rules first.

## Files
| # | File | What it is |
|---|---|---|
| 1 | `01-community-answer-kit.md` | 10 answer drafts (Reddit, Quora, Facebook groups) and the per-community rules checklist |
| 2 | `02-directories-and-launch.md` | AlternativeTo and SaaSHub copy, Product Hunt checklist, Indie Hackers and BetaList outline |
| 3 | `03-partner-outreach.md` | 3 email templates (DJs and MCs, venues, planners and photographers), 2 commission options, tracking sheet |
| 4 | `04-press-requests.md` | HARO, Source of Sources and Connectively response template and 5 expert angles |
| 5 | `05-short-video-scripts.md` | 10 hooks of 15 seconds each, built only from demo footage and labeled examples |
| 6 | `06-weekly-routine-and-utm.md` | The 3 to 4 hour weekly routine and the UTM naming table |
| 7 | `07-guest-loop-proposal.md` | Product proposal for the post-event guest loop (needs Tanya's approval, no code written) |

## Rules every draft follows
- American English, no em-dashes or en-dashes, plain and warm, "you".
- Only facts from this repository: `src/content/copy.en.ts`, `src/config/pricing.ts`, the demos and the blog. No invented customers, reviews, numbers, founder stories or reactions. Where a story is needed, the draft has a `[bracket]` for the human to fill in with something true, or it is a labeled example.
- No country or business details beyond the public email, no real person's data.
- Prices stay out of anything meant to read like blog text. Where a directory form asks for a price, the draft says "one-time purchase per game" and points to the live pricing section; the numbers live in `src/config/pricing.ts`.
- Value first, product last, disclosure in the middle. The poster says who they are every time.

## One deliberate change to the plan's answer template
The plan's sample reply says "What worked for us". We have no real events to claim that about (see CLAUDE.md: never invent first-hand experience). The drafts say "what tends to work" and "common approach" instead. Tanya may add a real first-hand line when one exists.

## Existing work this builds on
- Pinterest (business account https://www.pinterest.com/heytadam/) already publishes pins with `utm_source=pinterest&utm_medium=organic&utm_campaign=<slug>&utm_content=<content>` (`docs/pinterest/new-pins-2026-12-18.md`). The UTM table keeps that convention and adds the other channels.
- The site records the first and last entry point per buyer in `tadam-src` and saves it as "Source" on each order (`src/lib/attribution.ts`). UTM tags from this kit show up there.
- Nothing here duplicates Pinterest. The plan's Pinterest item is already running.

## Decisions needed from Tanya
1. **Affiliate commission** (plan section 9, question 3): option A (cash commission) or option B (customer discount plus a free game for the partner). See `03-partner-outreach.md`.
2. **Who posts, under which name** (plan question 7). Every community draft has a `[your name]` slot.
3. **Guest loop** (`07-guest-loop-proposal.md`): approve building it, and decide on the referral reward. It touches the game player, which today runs partly on the older game backend.
4. **Real numbers and reviews for press and directories** (plan questions 1 and 2): until Tanya supplies verified counts, every draft leaves them out.
5. **Free taste version** (plan question 4): the drafts never promise one. A free demo exists (3 demos on the homepage).
6. **Product Hunt**: wait for a real feature or version to launch around? The checklist assumes yes.
7. **Which short-video format** to shoot first (see file 5).
