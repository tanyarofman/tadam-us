# Weekly routine (3 to 4 hours) and UTM naming

Plan section 8 assumes a small team and about 3 to 4 hours a week for off-site work, next to site building. This is a checklist to run every week, with a named owner (plan question 7: a real person, not an anonymous brand account).

## Weekly routine
| Block | Time | Task | Output |
|---|---|---|---|
| 1. Value answers | 60 min | Find 2 real questions (Reddit, Quora, Facebook groups) that match the 10 types in file 1. Read each community's rules first. Write and post 2 answers; mention the product in at most 1 of every 3 to 4 answers, with disclosure. | 2 rows in the community log |
| 2. Partner emails | 60 min | Research and send 5 personal emails from file 3 (DJs and MCs, venues, planners and photographers). Send follow-ups that are due (7 days). Update the tracking sheet. | 5 new rows, follow-ups done |
| 3. Press requests | 10 min a day, 50 min a week | Scan the HARO, Source of Sources and Connectively digests (file 4). Answer only matching requests. | 0 to 3 answers logged |
| 4. Short video | 30 to 45 min | Pick the next script from file 5, edit, caption, post one video. | 1 post |
| 5. Directory or listing step | 15 min | Work the next item in file 2 (AlternativeTo, SaaSHub, Product Hunt prep). Skip when done. | status updated |
| 6. Measure and decide | 30 min | Read GA4 by source and campaign, the order "Source" field, Search Console. Update the log; stop channels that bring traffic but no conversions or carry ban risk. | 3-line note, one change for next week |

Pinterest already runs on its own weekly automation (`docs/pinterest/`); do not add it to the 3 to 4 hours except for the ledger check.

## Weekly note template
```
Week of [date], owner [name]
Posted: [n answers, n emails, n press, n videos]
Visits by source: [from GA4, utm_source]
Create starts / paid orders by source: [from GA4 and order emails]
What worked: [facts only]
What risks a ban or wastes time: [e.g., a community removed a post]
Next week: [one change]
```

## KPI (plan section 8)
Organic traffic to money pages, rankings, demo plays, create starts, paid orders by source and UTM, partner referral rate, new reviews, mentions and inbound links. Do not judge a channel on traffic alone. Remember (from `docs/seo/status.md`) that earlier funnel events were our own tests; only count real purchases.

## UTM naming table
Rules: all lowercase, hyphens not spaces, no personal data, no accents. The site lowercases and truncates each value to 60 characters when it records the visit (`src/lib/attribution.ts`), and it saves the first and last entry as the order "Source" (only after cookie consent where the banner applies, so some orders will say "unknown"). Treat UTM as a strong hint, not a guarantee.

Pattern: `https://tadamevents.com/<page>/?utm_source=<source>&utm_medium=<medium>&utm_campaign=<campaign>&utm_content=<optional>`

| Channel | utm_source | utm_medium | utm_campaign | utm_content (optional) |
|---|---|---|---|---|
| Reddit answer | `reddit` | `community` | `<topic>-thread` (e.g. `wedding-thread`, `party-thread`, `hr-thread`) | subreddit, e.g. `weddingplanning` |
| Quora answer | `quora` | `community` | `<topic>-answer` (e.g. `kahoot-alternative`) | question slug |
| Facebook group | `facebook-group` | `community` | `<topic>-group` | group nickname |
| Pinterest (existing) | `pinterest` | `organic` | article slug | pin id or `<slug>-01` |
| AlternativeTo | `alternativeto` | `directory` | `listing` | |
| SaaSHub | `saashub` | `directory` | `listing` | |
| Product Hunt | `producthunt` | `launch` | `<launch-name>` | `maker-comment` or `post` |
| Indie Hackers / BetaList | `indiehackers`, `betalist` | `community` | `build-story` | |
| Partner outreach email | `partner-outreach` | `email` | `dj-mc`, `venue`, `planner-photographer` | `t1`, `t2`, `t3` |
| Partner referral link | `partner-<slug>` | `referral` | `dj`, `venue`, `planner`, `photographer` | |
| Press (HARO and others) | `press` | `earned` | `<outlet-slug>` | |
| Newsletter / podcast pitch | `<name-slug>` | `newsletter` | `pitch` | |
| Short video | `instagram`, `tiktok`, `youtube` | `social` | `video-<n>` | script number |
| Post-event email (proposal, file 7) | `post-event` | `email` | `review-request` or `referral` | |
| Game end-screen QR (proposal, file 7) | `game-end` | `qr` | `guest-loop` | |
| Referral code (proposal, file 7) | `referral` | `code` | `<code>` | |

Notes
- The plan's example `utm_source=reddit&utm_medium=community&utm_campaign=wedding-thread` matches the first row.
- The Pinterest rows follow what the account already uses (`docs/pinterest/new-pins-2026-12-18.md`).
- Where a community bans links, post none; people will find the site anyway. Never put an UTM link in a place that bans links.
- Never tag with anything about the person (names, emails, order IDs).

## Community and outreach log (one sheet, two tabs)
**Tab Answers:** date, platform, community, thread URL, question type (1 to 10), product mentioned (yes or no), link used (yes or no), rules checked on (date), UTM used, result after 7 days (replies, removed, visits).
**Tab Partners:** see the layout at the end of file 3.
**Tab Press:** date, outlet, request, answered (yes or no), published, link.
