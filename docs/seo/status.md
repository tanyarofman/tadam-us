# Blog and SEO status (US and Europe site)

Last updated: 2026-12-19, evening (all organic-plan PRs merged, see `../history/2026-12-19-organic-plan-merge-and-qa.md`; five new comparison pages under /compare/, see `../history/2026-12-19-compare-pages.md`; B2B page `/team-building-trivia/` added, see `../history/2026-12-19-team-building-trivia-page.md`; earlier: Pinterest Trends batch: New Year's trivia and 2000s theme party written, New Year's Eve and Christmas games refreshed, released 2026-12-18; see `../history/2026-12-18-pinterest-trends.md`). St. Patrick's Day trivia waits as a draft until late January. In October 2027, refresh the Christmas games article.

This repository started on 2026-11-24 as a copy of the Israeli site. The Israeli blog history and its plans are in `tadam-il` (and in this repository's git history). The older Hebrew research files in `docs/seo/` (`keyword-research-2026-11*.md`, `keywords-il.csv` and the `-il` data files) describe the Israeli market and are kept only for reference.

## Where things are
| What | File |
|---|---|
| Market research and article plan (US, UK, Ireland, Germany) | `keyword-research-us-2026-11.md` |
| Site review (Cite-Me AI search) with fixes and open decisions | `site-review-us-2026-11.md` |
| How to write an article | `content-playbook.md` (rules) and `CLAUDE.md` |
| How to research | `how-to-research.md`, `tools/seo/research.py --market us` |
| Verified sources | `sources.md` |
| Session records (what was decided and why, by date) | `../history/` (start with `2026-11-24-us-site-setup.md`) |
| Paddle review checklist (website and account) | `../paddle/paddle-checklist.md` |

## AI search visibility, first check (2026-12-26)
Asked ChatGPT, Perplexity and Google AI Mode 5 buyer questions (US). Tadam was cited once, by Perplexity, which named it "Best overall" for a personalized birthday trivia game. ChatGPT and Perplexity both describe the site correctly when asked by name, so they can read it; the likely gaps are Bing and mentions on other sites. All 112 pages were sent to Bing through IndexNow the same day (accepted); Bing had 29 pages indexed that day, up from 0 on 2026-12-07. Record and next steps: `../history/2026-12-26-ai-visibility-and-not-set.md`.

## Product structured data fix (2026-12-20)
Search Console reported a missing product image (critical) and missing return policy and shipping details on the event landing pages. Fixed in the shared template, with a build test. Open: after the deploy, press "Validate fix" in Search Console. Record: `../history/2026-12-20-product-structured-data.md`.

## Trust, hubs and measurement (2026-12-19)
`/about/`, event hubs at `/events/`, article bylines, an expanded footer, a homepage eyebrow, GA4 `page` and `entry_*` parameters, `docs/seo/utm.md` and `npm run check:links` (orphans fixed). Merged and live 2026-12-19. Open: Tanya's answers on named people and photos for `/about/` and a named blog author (all bylines are still "By the Tadam! team"): `../history/2026-12-19-trust-hubs-footer.md`.

## Off-site promotion kit (2026-12-19)
Drafts for Tanya, documents only, nothing posted: community answers and rules checklist, AlternativeTo and SaaSHub copy, Product Hunt checklist, partner outreach templates, press request template, 10 short-video scripts, the weekly routine with UTM table. Start with `offsite/README.md`; record `../history/2026-12-19-offsite-promotion-drafts.md`. Decided 2026-12-19: no commission or referral of any kind, no end-screen QR or referral code, Tanya posts from her own account. Open: read each community's rules before the first post; the press bio still has a `[title]` slot.

## Post-event thank-you email (2026-12-19, merged, switched off)
Daily scheduled function mails the organizer 1 day after the event date (reply-based review, optional guest video), off until `POST_EVENT_EMAIL_ENABLED=true` (set it when real orders exist; no test send has been made yet). Record: `../history/2026-12-19-post-event-email.md`.

## Event landing pages (2026-12-19)
Twelve commercial pages (wedding, birthday, bar/bat mitzvah, retirement, bachelorette/hen, bridal shower, family reunion, anniversary, plus 30th/40th/50th/60th birthday) built from one template, merged and live 2026-12-19. Google indexing: wedding and birthday requested; the rest is queued in scheduled tasks from 2026-12-20 (the daily quota is small). The bar/bat mitzvah blog article stays hidden, so the page no longer links to it. See `../history/2026-12-19-usecase-landing-pages.md`.

## Office holiday party page (2026-12-19)
`/office-holiday-party-game/` (wedding-style template, wizard tile "Office party"): peak search is November and December ("holiday party games for work" about 1,900 a month in the US, "office christmas party games" about 2,400), so request indexing now and refresh it each October. Linked from the work hub, the footer, `/team-building-trivia/` and `llms.txt`. Record: `../history/2026-12-19-office-holiday-party-page.md`.

## Comparison pages (2026-12-19, merged)
`/compare/kahoot-alternative/`, `/jackbox-alternative/`, `/mentimeter-slido/`, `/diy-trivia-vs-tadam/`, `/hire-a-trivia-host/` next to `/jackbox-kahoot/`. Competitor facts logged in `sources.md`. Indexing: kahoot and jackbox requested, the other three queued for 2026-12-20. Re-check competitor facts before any edit.

## International markets (2026-12-18)
Search demand measured in Spain, Mexico, Brazil and Germany (German): `../history/2026-12-18-intl-market-volume.md`. Germany is the strongest (wedding games, JGA ideas, teambuilding); a SERP check and suggestions run followed: `../history/2026-12-18-germany-serp-and-suggestions.md`. No site changes; a German section is waiting for Tanya's decision.

## Examples library (2026-12-19)
`/examples/` and eight event pages (wedding, birthday, retirement, bachelorette, bridal shower, bar and bat mitzvah, anniversary, family reunion): fictional example questions, host script, timing tips and a printable sheet, merged 2026-12-19. Indexing: `/examples/`, wedding and birthday requested, six pages queued for 2026-12-20. Details and open questions: `../history/2026-12-19-examples-library.md`.

## Homepage updates, November 25 and 26, 2026

PR #54 was merged and published on November 25: Basic/VIP packages, custom hosts,
revised copy, demo cards, testimonials, navigation and scroll effects. Ilan approved
PR #61 for production on November 26: Basic $99 / VIP $149, and his supplied
customer quotes and portraits for Elizabeth W., Noah H. and Susan O. The customer
testimonials replace the fictional samples and include the supplied 5/5 ratings,
review dates and publication permission. Game review schema describes the actual
Tadam trivia game and matches the visible cards and 5/5 average across these three
reviews. The follow-up display revision removes dates from the cards and optional
review markup and moves the existing 5/5 summary below the cards. See
`../history/2026-11-26-testimonial-display.md`.
Game is supported for Google review snippets; display is not guaranteed. Details:
`../history/2026-11-26-pricing-and-testimonials.md`. The historical live-site checks
below predate these updates; `/create` remains the existing coming-soon page.

The next homepage revision makes "Watch the demo" open Tom's English recording
in the existing popup with sound, title "Demo Video", no caption, and scroll
restoration on close. The scrolling demo is unchanged. Details:
`../history/2026-11-26-watch-demo-popup.md`.
Mobile testimonials now replace one another while scrolling, using the same
sticky scene approach as How it works. Desktop cards, review content, the visible
rating summary and Game schema are preserved. Details:
`../history/2026-11-26-mobile-testimonial-scroll.md`.
Ilan subsequently supplied `tadam-tom-demo-16x9.mp4` as the replacement for both
full demo players: the popup and scrolling section now share that 93-second
1080p recording and its matching poster. Details:
`../history/2026-11-26-tom-demo-recording.md`.
Production deployments resumed after the earlier Netlify credit block. The
Netlify dashboard confirms main@4963084 (PR #68, including the earlier homepage
updates) was published on November 26.

On November 28, Ilan requested the same mobile scroll replacement for the live
demo and pricing cards, plus vertically centered testimonials, and authorized
production release. Review content and schema are unchanged. Details:
`../history/2026-11-28-mobile-card-sequences.md`.
The follow-up demo image fix makes the artwork fill its card in mobile Safari
when the image height is capped. Details:
`../history/2026-11-28-demo-image-fill.md`.

The November 28 create-flow revision starts at event selection and uses ten
numbered steps, optional stories, a photo gallery, custom host uploads and
automatic package selection. Details: `../history/2026-11-28-create-flow-revision.md`.

## Paddle review status (checked on the live site, 2026-11-24)
- **Not submitted to Paddle yet.** There is no record of a sandbox or live account, or of a domain submission.
- **Website requirements 1 to 11 pass:** product description, $99 price, `/terms` (Paddle as merchant of record), `/privacy`, `/refunds` (14 days), the legal name in the footer and on the legal pages with no country or address, email contact only, self-serve wording in the site and the blog, invented hosts.
- **Blocking the review:**
  1. `/create` (every "Create yours" button) is a "Coming soon" page with no checkout yet (checklist requirement 12).
  2. The legal pages still need a lawyer's review.
- **Then:** open the live Paddle account and submit `tadamevents.com` for website approval (requirement 13). Details in `../paddle/paddle-checklist.md` and `../history/2026-11-24-remove-israel.md`.

## Done
- 2026-11-24: first research round ($2.37 of the approved $10), the site review, and the article plan.
- 2026-11-24: wave 1, articles 1 to 4 written (PR #4, merged 2026-11-24): `newlywed-game-questions`, `wedding-shoe-game-questions`, `how-well-do-you-know-me-questions`, `bridal-shower-games`. Headings approved by Tanya. Questions came from the saved data (`questions-us-2026-11-24.csv`, `serp-us-2026-11-24.csv`), so no new DataForSEO spend. Each has a labeled example scenario waiting for a real story.
- 2026-11-24: wave 1, articles 5 to 8 written (PR #5, merged 2026-11-24): `bridal-shower-trivia-questions`, `40th-birthday-party-ideas`, `50th-birthday-party-ideas`, `super-bowl-party-games`. Articles 1 and 4 now link to the bridal shower trivia article. No new DataForSEO spend (still $2.37).
- 2026-11-24: domain tadamevents.com live, `noindex` removed, canonical URLs and sitemap on the new domain; hey@tadamevents.com forwards like hey@heytadam.com.
- 2026-11-24: Search Console verified for tadamevents.com (Domain property, DNS TXT record in Netlify DNS) and both sitemaps read successfully (22 pages). Bing Webmaster Tools added by import from Search Console; sitemap submitted.
- 2026-11-24: DataForSEO questions for the 8 rewrite topics (`data/questions-us-rewrites-2026-11-24.csv`, 507 questions): $0.29 (balance $40.61 to $40.31). Total this round: $2.66 of the approved $10.
- 2026-11-24: DataForSEO questions for wave 3 (virtual team building, family trivia, 50th anniversary, sweet 16 party ideas, trivia questions for work; `data/questions-us-wave3-2026-11-24.csv`, 281 questions): $0.18 (85 calls). Balance $40.03 before, $39.60 after; the other $0.25 of that drop was spent by another session at the same time. Total this round by balance (start about $42.97, now $39.60): $3.37 of the approved $10. The logged lines add up to $3.09, so about $0.28 is not logged yet by the session that spent it.
- 2026-11-24: wave 3, PR 1 (headings approved by Tanya): `team-trivia-for-work` and `virtual-team-building-activities`. The virtual article says honestly that remote play in Tadam isn't confirmed yet. Both have a labeled example scenario waiting for a real story.
- 2026-11-24: 4 year-round rewrites for the US (headings approved by Tanya): `team-building-activities-for-work` (renamed from `team-building-day-ideas`, 301 redirect), `general-knowledge-trivia-questions` (now "trivia questions for adults"), `bachelorette-party-games`, `icebreaker-questions`. Deleted `hanukkah-riddles` and `tu-bishvat-quiz` (301 to /blog/). Wave 1 articles now link to the rewrites.
- 2026-11-24: DataForSEO questions for the 7 wave 2 topics without saved data (`data/questions-us-wave2-2026-11-24.csv`, 451 questions: baby shower games, 30th birthday ideas, 60th birthday party ideas, wedding reception games, couples shower ideas, rehearsal dinner ideas, engagement party ideas): $0.25 (balance $40.31 to $40.06). Total this round: $2.91 of the approved $10. Wave 2 and wave 3 are written in their own sessions; use this file there.
- 2026-11-24: wave 3, PR 3 (headings approved by Tanya): `family-reunion-games` and `family-trivia-questions`. Merged 2026-11-24 at Tanya's request (the plan was early June 2027; family reunion searches peak in July). Tadam sections use the self-serve wording from PR #17. Each has a labeled example scenario waiting for a real story.
- 2026-11-24: wave 3, PR 2 (headings approved by Tanya): `graduation-party-games`, `50th-anniversary-party-ideas`, `sweet-16-party-ideas`. Merged 2026-11-24 at Tanya's request (the plan was March 2027; sweet 16 peaks in March, graduation and the 50th anniversary in May). Each has a labeled example scenario waiting for a real story.
- 2026-11-24: test email to hey@tadamevents.com arrived (Tanya).
- 2026-11-24: wave 4, PR 2 (headings approved by Tanya): `thanksgiving-family-games` (25 games, 12 checked trivia questions) and `friendsgiving-games` (20 games). For next season: merge any time, but they matter from early October 2027. Questions from `data/questions-us-wave4-2026-11-24.csv` (no new spend in this PR). Cross-links: Thanksgiving links to Christmas games for family, Friendsgiving to office Christmas party games, and Christmas games for family to New Year's Eve games. `office-christmas-party-games` and `new-years-eve-games` already have 5 internal links, so they don't link to Christmas trivia yet.
- 2026-11-24: `christmas-trivia-questions` (US) and `christmas-quiz-questions` (UK) link to each other, replacing each one's link to the general trivia article (both stay at 5 internal links).
- 2026-11-24: DataForSEO questions for 4 wave 4 topics without saved data (`data/questions-us-wave4-2026-11-24.csv`, 202 questions: christmas family games, christmas games for family, thanksgiving family games, friendsgiving games): $0.15. Balance read $39.82 before and $39.35 after; the difference includes other sessions running at the same time. Running total this round: about $3.63 of the approved $10 by the balance ($2.37 before the rewrites, then $40.61 down to $39.35); the $3.82 below adds up the sessions' own estimates, which overlap. Read the balance again before the next round.
- 2026-11-24: wave 4 Christmas articles, written fast for December 2026 at Tanya's request (headings approved): `christmas-trivia-questions` (60 questions, every answer checked; sources in `sources.md`) and `christmas-games-for-family` (25 games). PR 1 of wave 4. Thanksgiving and Friendsgiving follow in PR 2, for next season (live by early October 2027).
- 2026-11-24: Hanukkah rewrites for US families (headings approved by Tanya, PR 1 of the seasonal batch): `hanukkah-games` (now targets dreidel game, 5,400, and hanukkah games, 720) and `hanukkah-trivia` (renamed from `hanukkah-quiz`, 301 redirect; targets hanukkah trivia, 720). No DataForSEO spend: the questions came from `data/questions-us-rewrites-2026-11-24.csv`. New sources: Library of Congress (dreidel history), Sefaria English, Smithsonian (National Menorah), Brandeis (Thanksgivukkah). After merge: Request indexing for both URLs in Search Console. Hanukkah 2026 starts at sundown Fri Dec 4.
- 2026-11-24: seasonal rewrites, PR 2 (headings approved by Tanya): `new-years-eve-games` (renamed from `new-years-eve-at-home`, 301; targets new years eve games 4,400 and new years eve at home ideas 390), `office-christmas-party-games` (renamed from `office-holiday-toast`, 301; targets office christmas party games 2,400 and holiday party ideas for work 720), and `pass-the-parcel-tasks` polished for UK readers (UK spelling, forfeits, the Hebrew name and the Shabbat FAQ removed). No DataForSEO spend. New sources: PLOS ONE (resolutions), Wikipedia (White Elephant), SHRM (inclusive holiday parties). After merge: Request indexing for the three URLs.

- 2026-11-24: DataForSEO questions for 7 wave 2 topics run again by the wave 2 session (it hadn't seen the run above): $0.91 (balance $40.06 to $39.15). Merged with the earlier file, which adds retirement party ideas; `data/questions-us-wave2-2026-11-24.csv` now has 543 questions. Total this round: $3.82 of the approved $10.
- 2026-11-24: wave 2, PR 1 (headings approved by Tanya): `30th-birthday-ideas` and `60th-birthday-party-ideas`, both peaking in January. (The self-serve wording fix this PR also carried was already merged in #17, so it was dropped on rebase.)

- 2026-11-24: wave 2, PR 2 (headings approved by Tanya): `couples-shower-games`, `rehearsal-dinner-ideas`, `wedding-reception-games`. No new DataForSEO spend.

- 2026-11-24: wave 2, PR 3 (headings approved by Tanya): `baby-shower-games`, `engagement-party-games`, `retirement-party-ideas`. No new DataForSEO spend. With PRs #19 and #22, all 8 wave 2 articles are written; see `../history/2026-11-24-wave2.md`.
- 2026-11-24: DataForSEO for the UK set (UK `location_code 2826`, Ireland 2372): questions for "mr and mrs quiz questions", "mr and mrs quiz", "hen party games", "hen do games", "christmas quiz questions" and "christmas quiz"; SERPs for the first three; UK volumes for 37 keywords and Ireland volumes for 22. Files: `data/questions-uk-2026-11-24.csv`, `data/questions-uk-christmas-2026-11-24.csv`, `data/serp-uk-2026-11-24.csv`, `data/volume-uk-set-2026-11-24.csv`, `data/volume-ie-set-2026-11-24.csv`, `data/volume-uk-christmas-2026-11-24.csv`. Spend $0.82 (balance $39.80 to $38.98). Total this round, from the balance: about $3.99 of the approved $10.
- 2026-11-24: UK set, article 1: `christmas-quiz-questions` (UK: christmas quiz 22,200, christmas quiz questions 14,800). Headings approved by Tanya. British spelling (Tanya's decision, now in CLAUDE.md). Deliberately different from the US Christmas trivia article (wave 4): British traditions, no film, music or character rounds. Should be live by early December 2026.
- 2026-11-24: UK set, articles 2 and 3: `mr-and-mrs-quiz-questions` (UK 6,600, Ireland 590) and `hen-party-games` (hen party games and hen do games, UK 9,900 each). Headings approved by Tanya, British spelling. Questions from the UK research (`data/questions-uk-2026-11-24.csv`, logged with the Christmas quiz PR). Link swaps approved by Tanya: `newlywed-game-questions` now links to the Mr and Mrs article (instead of how-well-do-you-know-me), and `bachelorette-party-games` links to hen party games (instead of bridal-shower-games).
- 2026-11-25: **Google Analytics 4** (PR #53, merged on Tanya's request; preview checked in GA4 Realtime): GA account "Tadam", property tadamevents.com, Measurement ID `G-RNQE8BY438` (`src/config/site.ts`). Consent Mode v2, option A: a cookie banner for Europe only, ads off everywhere, "Cookie settings" in the footer. Site events (create, demo, contact clicks, FAQ, Coming soon signup) go to GA4. Privacy policy section 9 and its draft updated. See `../history/2026-11-25-google-analytics.md`.
- 2026-11-25: **Indexing, all pages at once.** Google's Request indexing quota (about 10 a day) was used up again, and URL inspection showed "No referring sitemaps detected": Search Console had last read the sitemap on 2026-11-24, when it listed 22 pages (the live sitemap now has 43). Tanya resubmitted `sitemap-index.xml` in Search Console (submitted 2026-11-25; check that "Discovered pages" goes up to 43). In Bing Webmaster Tools she submitted all 43 sitemap addresses in URL Submission (quota 100 a day, "43 URLs submitted successfully") and added `sitemap-0.xml` directly, because Bing had found only 1 address through the sitemap index.
- 2026-11-25: **IndexNow** (PR "IndexNow"): after every production deploy, the Netlify function `netlify/functions/deploy-succeeded.mjs` tells Bing (and the other IndexNow engines) which pages are new, changed or removed, so new articles don't need manual submission in Bing. Key file `public/4133d0b66cd2c52cdac1f70b5cc52e5c.txt` (public by design). The page fingerprints of the last deploy are kept in Netlify Blobs (store `indexnow`); the first production deploy sends all 43 pages. Logs: Netlify, Logs, Functions, `deploy-succeeded`. Google doesn't use IndexNow: for Google, the sitemap and Request indexing still apply.
- 2026-11-28: **Wave 5** (headings approved by Tanya, `headings-wave5-2026-11-28.md`). DataForSEO questions for 6 topics (`data/questions-us-wave5-2026-11-28.csv`, 177; `data/questions-uk-wave5-2026-11-28.csv`, 142): $0.22 (balance $37.37 to $37.15). PR #89 (seasonal, merge first; live 4 to 8 weeks before Feb 14): `valentines-day-party-ideas`, `galentines-party-ideas`. PR #90 (year-round): `pub-quiz-questions` and `stag-do-ideas` (UK spelling), `70th-birthday-party-ideas`, `80th-birthday-party-ideas`. After merge: Request indexing in Search Console for https://tadamevents.com/blog/valentines-day-party-ideas/, https://tadamevents.com/blog/galentines-party-ideas/, https://tadamevents.com/blog/pub-quiz-questions/, https://tadamevents.com/blog/stag-do-ideas/, https://tadamevents.com/blog/70th-birthday-party-ideas/ and https://tadamevents.com/blog/80th-birthday-party-ideas/ (Bing gets them through IndexNow).
- 2026-11-28: **Product and comparison pages** (headings approved by Tanya). DataForSEO, US: volumes for 30 product and competitor phrases and 4 SERPs (`data/seeds-us-trivia-maker.txt`, `data/volume-us-trivia-maker-2026-11-28.csv`, `data/serp-us-trivia-maker-2026-11-28.csv`). Spend $0.10 (balance $37.15 to $37.05). Finding: "trivia maker" (3,600) is free quiz builders, a poor fit, so the product page targets "party trivia game" (2,900) and "how to make a trivia game" instead; "games like jackbox" (1,000) fits better than "kahoot alternative" (210, mostly teachers). New pages `/party-trivia-game/` and `/compare/jackbox-kahoot/`, linked from 6 articles, the footer and `llms.txt`. See `../history/2026-11-28-party-trivia-compare-pages.md`.

## Search Console, first week (Nov 23 to 28, read 2026-11-30)
11 clicks, 1,740 impressions, average position 50. US 927 impressions, Canada 231, UK 198. Birthdays are a third of query impressions ("60th birthday" at position 11). Page 1: `pass-the-parcel-tasks` (position 9, 4 clicks). Top positions on small queries: friendsgiving games (2), general knowledge trivia (2), graduation party games (7), small sweet sixteen party ideas (3). Far: bridal shower (76 to 91), icebreakers (74). No branded searches yet.

## Organic snapshot, read 2026-12-02 (Search Console to Nov 30, GA4 to Dec 1)
- **Search Console (Nov 23 to 30):** 22 clicks, 3,750 impressions, CTR 0.6%, average position 50.8 (Nov 23 to 28 was 11 / 1,740). Daily impressions 9, 89, 273, 577, 793, 958, 1,049: still rising, growth slowing. 45 of 51 pages have impressions; the home page has 8 and there are no branded queries.
- **Markets:** US 1,925 impressions / 9 clicks; UK 486 / 8 (CTR 1.6%, best); Canada 381 / 1; India 139; Australia 122 (not a target market yet). Mobile position 35.9 vs desktop 62.3.
- **Pages:** `pass-the-parcel-tasks` 274 impressions, position 9, 8 clicks (a third of all clicks). Most impressions with no clicks: `virtual-team-building-activities` 440 (position 70), `60th-birthday-party-ideas` 340 (35), `40th-birthday-party-ideas` 260 (54), `icebreaker-questions` 249 (71), `sweet-16-party-ideas` 230 (31), `team-building-activities-for-work` 213 (56), `bridal-shower-games` 209 (80).
- **Query themes (top 100 queries, 1,076 impressions):** team building and work 35%, birthdays 31%, wedding and showers 22%. Close to page 1: "60th birthday" (79 impressions, position 12.4), "sixtieth birthday" (8), "passing the parcel" (7.8), "celebrate 30th" (7.2), "30th birthday ideas" (28.6), "sweet 16 party ideas" (29.6, 27,100 a month).
- **GA4 (last 28 days, effectively Nov 25 to Dec 1):** 274 sessions: Direct 224, Organic 49 (bing 25, google 24), Referral 1. Organic engagement rate 36.7% vs Direct 27.2%, 1m40s vs 25s. Direct includes data center cities (Council Bluffs, Boardman, Ashburn, Glenview), so likely bots. Bing Webmaster still showed 0 impressions (lag). 19 views of "Page Not Found".
- **Funnel events (all channels, users):** pricing_view 34, cta_create_click 11, create_start 7, create_order_submit 5, create_checkout_open 5, create_paid 2 (3 events). **Tanya checked on 2026-12-02: there were no real purchases; every create_paid, checkout and order event up to that date is our own testing, so leave them out of any calculation.** No `blog_game_answer` yet (card live Dec 1; the event fires, checked locally). GA4 revenue shows $0: no purchase value is sent. Orders don't store the visitor's source.
- **Follow-ups (2026-12-02):** all 51 sitemap pages are on Google (stag do and jackbox-kahoot included); GA4 key events now `cta_create_click`, `create_start`, `create_order_submit`, `purchase` (`blog_game_answer` once it has arrived); PR #114 birthday titles and footer links; PR #115 redirects for the 404s. Record: `../history/2026-12-02-organic-report-and-fixes.md`.
- **Fix in branch `feat/organic-attribution` (2026-12-02):** every page records the first and last entry point (source / medium, landing page, date) in localStorage `tadam-src`, under the same consent rule as the cookie banner (`src/lib/attribution.ts`); each order saves it as the field `source`, shown as "Source" in the team's order email; the Paddle checkout now also sends GA4's `purchase` event with the amount, so GA4 shows revenue by channel. Privacy page and its draft list `tadam-src`.

## Bing: no pages indexed (checked 2026-12-07)
- **Why Bing Webmaster shows 0 clicks and 0 impressions:** Bing has not indexed a single page. Site Explorer: no indexed URLs. URL inspection of the home page and `pass-the-parcel-tasks`: "Discovered but not crawled" since 2026-11-24 / 25. Bing knows the pages (sitemap read 2026-12-03, 52 URLs, no errors) but has not fetched them.
- **The site is not the problem:** Bing's Live URL test on `pass-the-parcel-tasks` says "URL can be indexed by Bing", no SEO/GEO issues, 2 markup types. As bingbot: every page 200, robots.txt allows all, no `noindex`, canonical correct, www and http redirect, IndexNow key file live. Likely cause: a new domain (2026-11-24) with almost no backlinks; Bing crawls new sites slowly. IndexNow and URL Submission only announce pages, they don't force a crawl.
- **Done 2026-12-07:** "Request indexing" (URL Inspection, quota 100 a day) for 15 pages: https://tadamevents.com/, https://tadamevents.com/blog/, https://tadamevents.com/blog/pass-the-parcel-tasks/, https://tadamevents.com/blog/30th-birthday-ideas/, https://tadamevents.com/blog/40th-birthday-party-ideas/, https://tadamevents.com/blog/50th-birthday-party-ideas/, https://tadamevents.com/blog/60th-birthday-party-ideas/, https://tadamevents.com/blog/70th-birthday-party-ideas/, https://tadamevents.com/blog/sweet-16-party-ideas/, https://tadamevents.com/blog/christmas-trivia-questions/, https://tadamevents.com/blog/christmas-quiz-questions/, https://tadamevents.com/blog/office-christmas-party-games/, https://tadamevents.com/blog/new-years-eve-games/, https://tadamevents.com/party-trivia-game/, https://tadamevents.com/compare/jackbox-kahoot/ (all "URL submitted successfully").
- **Next:** the one-time scheduled task "tadam-us-bing-indexing-check" (Tanya's desktop app, 2026-12-14 09:30) checks Site Explorer, requests indexing for the remaining sitemap pages (pre-approved) and reports insights in Hebrew; record in `~/projects/tadam-us-seo-checks/`. If still "Discovered but not crawled", request the rest, get first backlinks (Pinterest heytadam, LinkedIn), and contact Bing Webmaster support.

## Organic snapshot, read 2026-12-06 (Search Console to Dec 3, GA4 to Dec 5)
- **Search Console (Nov 23 to Dec 3):** 41 clicks, 6,760 impressions, CTR 0.6%, average position 49 (the 2026-12-02 read: 22 / 3,750 / 50.8). Daily impressions peaked at 1,157 on Dec 1, then 999 and 854: a plateau, spread over many pages (noise in a 2-day window, not a drop on one page). About 6 clicks a day.
- **One page carries the site:** `pass-the-parcel-tasks` 18 of 41 clicks, 630 impressions, position 9, CTR 2.9%, the only page on page 1. Its searchers mostly plan children's parties, so it is low-intent traffic for Tadam.
- **Biggest bucket, zero value:** `virtual-team-building-activities` 1,063 impressions, position 71, 0 clicks. The team and work query cluster: 1,455 impressions, 1 click. ~~Decision (Tanya, 2026-12-06): stop investing in remote team building.~~ **Reversed by Tanya on 2026-12-10:** the note that remote play was dropped was wrong. Tadam works fully remote on Zoom, Google Meet and Microsoft Teams (one person shares the screen, everyone watches full screen, scans the QR code with a phone and plays). Remote and hybrid work events are a target again; see "Remote play and work events (2026-12-10)" below.
- **Birthdays are the opportunity** (closest to page 1 and the best product fit): "60th birthday" position 15 (94 impressions), `60th-birthday-party-ideas` 531 impressions / 3 clicks, `80th` position 16 / 2 clicks, `70th` position 19, `sweet-16` 4 clicks at 32, `30th` at 36. Pattern on all three milestone pages: the short query ("60th birthday", "80th birthday", "70th birthday ideas") ranks 12 to 21, the head query ("Nth birthday party ideas") ranks 38 to 83.
- **Markets:** UK 18 clicks from 1,034 impressions (CTR 1.7%), US 16 from 3,535 (0.5%), Canada 2 from 485. Mobile position 35.5 vs desktop 59.6. About 500 impressions from India, Philippines, Brazil and Pakistan (not target markets).
- **Seasonal:** `christmas-trivia-questions` 223 impressions at 44; `christmas-quiz-questions` (UK) 5 clicks; `hanukkah-games` position 20. Zero impressions (all indexed): `hanukkah-trivia`, `family-trivia-questions`, `team-trivia-for-work`, `thanksgiving-family-games`, `stag-and-doe-games` (new Dec 3). Trivia-only articles barely surface against the big trivia sites.
- **GA4 (last 28 days, to Dec 5):** google / organic 30 sessions, 77% engaged, 3m10s per session: real readers. bing / organic 26 sessions, all 0s and landing on `/any-missing-page` and `/create`: bots, ignore them. GA4 counts fewer Google visits than Search Console clicks (30 vs 41), partly because of the Europe consent banner (the UK is the top click country).
- **Conversions from organic: none.** 0 `blog_game_answer` since the card went live on Dec 1; on 2026-12-06 the event was checked on the live site (pass the parcel): it reaches GA4 (HTTP 204), so no real reader has answered yet. The card sits at 25% of the pass the parcel page on desktop (screen 3 of 11.5). The 3 organic key events came from returning users (0 new users) landing on `/` and `/create`: almost certainly internal (Ilan). No branded searches.
- **Follow-ups done 2026-12-06 (PR feat/organic-dec6-birthday-push):** `70th` search title and description now target "70th birthday ideas" (US 5,400 a month vs 2,400 for "70th birthday party ideas"); `60th` has a short paragraph for "60th birthday ideas for dad" (UK 2,900, US 1,300) and mom; `pass-the-parcel-tasks` (the strongest page) links to the 60th. The 60th title was changed on 2026-12-02 (PR #114), so it stays until the mid-December read.
- **DataForSEO 2026-12-06:** volumes for 59 birthday phrases, US and UK (`data/seeds-us-birthday-2026-12-06.txt`, `data/volume-us-birthday-2026-12-06.csv`, `data/volume-uk-birthday-2026-12-06.csv`): $0.18 (balance $34.04 to $33.86); questions for 3 new topics (`data/questions-us-birthday-2026-12-06.csv`, 137 questions): $0.11 (to $33.75). Total this round $0.29. Almost every birthday search peaks in **January**, so new birthday articles must go live in December. New articles: `headings-birthday-2026-12-06.md`, **headings approved by Tanya on 2026-12-06**; writing scheduled for 2026-12-07.
- **Measurement (2026-12-06):** GA4 custom dimension **Placement** (event parameter `placement`) registered, so Create clicks can be split by card, end box and sticky button. Team devices: open any page once with `?team=1` (`?team=0` undoes it) and the device sends `traffic_type=internal`, which the existing "Internal Traffic" data filter drops (Tanya's decision: exclude Ilan's own visits, which the home-IP rule didn't catch). Ilan does this once on each phone and computer after the PR is merged: https://tadamevents.com/?team=1
- **Card placement:** no change yet. Sample too small (about 15 real organic blog visits since Dec 1). Re-check when there are 150+ organic blog sessions; if answers stay at 0, test the card after the 1st H2 on the top pages.
- **Next read:** the scheduled task "tadam-us-seo-check" (every 3 days, 09:30, in Tanya's desktop app) reads Search Console, GA4 and DataForSEO (max $1 a run), compares with the previous run and proposes up to 5 changes in Hebrew; it never edits the site. Its reports are in `~/projects/tadam-us-seo-checks/` on Tanya's Mac (outside the repository). See `../history/2026-12-06-organic-insights-and-seo-agent.md`.

## Remote play and work events (2026-12-10)
- **Product fact (Tanya, 2026-12-10):** Tadam works remotely on Zoom, Google Meet and Microsoft Teams. Someone shares the game screen, everyone sees it full screen, scans the QR code with a phone and plays. Earlier notes saying remote play was unconfirmed (2026-11-24) or dropped (2026-12-03) are wrong.
- **Audience:** international companies with employees around the world, organizations, municipalities. **Uses:** team building, getting to know new hires, all hands, quarter or year wrap-up, a big milestone.
- **Fixed:** the last section of `virtual-team-building-activities` now describes the remote flow and these uses.
- **Search Console (28 days to Dec 8):** 47 clicks, 9,490 impressions, position 52.3. `virtual-team-building-activities` 1,842 impressions, position 74.7, 0 clicks; `team-building-activities-for-work` 471 at 56.2. 188 queries sit at positions 5 to 20 with 587 impressions in all (211 of them pass the parcel); the biggest: "60th birthday" 97 at 16.2, "80th birthday" 36 at 18.6.
- **DataForSEO 2026-12-10:** 100 remote and work-event phrases and 23 birthday phrases in the US, UK and Canada (`data/seeds-us-remote-2026-12-10.txt`, `data/seeds-ca-birthday-2026-12-10.txt`, `data/volume-{us,uk,ca}-{remote,birthday}-2026-12-10.csv`) and 12 US SERPs (`data/serp-us-remote-birthday-2026-12-10.csv`): $0.57 (balance $31.70 to $31.13); questions for 4 seeds (`data/questions-us-remote-birthday-2026-12-10.csv`, 291 questions): $0.14 (to $30.98). Total for the day $0.71.
  - Remote, US a month: virtual team building activities 1,600 (CPC $21.84), all hands meeting 1,600, virtual team building games 1,000 ($9.68), office trivia questions 1,000, employee engagement activities 880, icebreakers for virtual meetings 720, remote team building activities 590, online team building games 590, virtual icebreakers 590, teams meeting games 390 (UK 140), virtual trivia 260, microsoft teams games 260 ($30). UK and Canada are about a tenth of the US. Volumes are small but the CPCs are the highest on the site: buyers, not browsers.
  - Birthdays, US / UK / Canada: 21st birthday ideas 6,600 / 2,400 / 170; 18th birthday ideas 6,600 / 2,900 / 390; birthday party ideas for adults 5,400 / 480 / 590; 25th 2,400 / 480 / 320; 75th 1,600 / 260 / 210; 65th 1,300 / 720 / 320. All peak in January. Page 1 for these is small blogs.
- **Done the same day (approved by Tanya):** long-tail edits on the 60th, 80th, pass the parcel (new seoTitle with "for Kids and Adults"), sweet 16 and 50th anniversary; `virtual-team-building-activities` upgraded (title with "and Games", a large groups and global teams section). Details: `../history/2026-12-10-remote-play-and-long-tail.md`.
- **2026-12-11: three new articles written** (headings approved by Tanya 2026-12-10, `headings-2026-12-10.md`):
  - `all-hands-meeting-ideas` (25 ideas; targets all hands meeting, US 1,600; year-round). Linked from `virtual-team-building-activities`.
  - `21st-birthday-ideas` (30 ideas; US 6,600, UK 2,400; peak January). Linked from `18th-birthday-ideas`.
  - `18th-birthday-ideas` (30 ideas; US 6,600, UK 2,900; peak January). Linked from `sweet-16-party-ideas`.
  - `src/lib/create-link.ts`: 18th and 21st preselect "Milestone birthday". Seven sources added to `sources.md`.
  - **After merge, request indexing:** https://tadamevents.com/blog/all-hands-meeting-ideas/ , https://tadamevents.com/blog/21st-birthday-ideas/ , https://tadamevents.com/blog/18th-birthday-ideas/
- **Indexing:** `birthday-party-games-for-adults`, `90th-birthday-party-ideas` and `stag-and-doe-games` are "URL is on Google" (2026-12-10).

## Organic read and next batch (2026-12-17)
- **Search Console, 7 days to Dec 15:** 75 clicks, 6.01K impressions, CTR 1.2%, position 38.6 (Dec 6 to 12: 35 / 4.32K / 51.1). 28 days: 122 clicks, 15.5K impressions, position 47.
- **Pages 7d (clicks / impressions / position):** pass-the-parcel 41 / 1,215 / 7.9; christmas-trivia 9 / 353 / 43.3; pub-quiz 5 / 167 / 49.6; 21st 4 / 415 / 19.0; 80th 3 / 232 / 20.3; 90th 3 / 193 / 12.1; valentines 2 / 154 / 42.0; how-well 2 / 93 / 48.3; 60th 1 / 343 / 38.1; icebreaker 1 / 260 / 75.2; 70th 1 / 188 / 27.3; 18th 1 / 106 / 34.3; virtual-team-building 0 / 1,138 / 70.3; stag-and-doe 0 / 84 / 13.5; all-hands 0 / 32 / 16.1.
- **Queries near page 1 (28 days):** "60th birthday" 148 at 15.4; "21st birthday" 57 at 11.1; "80th birthday" 58 at 20.2; "70th birthday ideas" 36 at 23.2; "stag and doe" 16 at 6.8; pass the parcel variants at 7 to 12.
- **GA4, 28 days to Dec 16:** Organic Search 121 sessions (52% engaged, 1m34s, 4 key events), Organic Social 43, Direct 361 (21% engaged, 17s: mostly bots). Revenue $0.
- **Reading:** new milestone birthday pages reach positions 10 to 30 within a week or two. Same pattern used for the next batch.
- **Written 2026-12-17** (headings approved by Tanya the same day, `headings-2026-12-17.md`): `birthday-party-ideas-for-adults`, `25th-birthday-ideas`, `65th-birthday-ideas`, `75th-birthday-ideas`, `virtual-trivia-games-for-work`. No DataForSEO spend (data from 2026-12-10). `create-link.ts` preselects "Milestone birthday" for 25th, 65th and 75th. Inbound links: 21st to 25th (was 30th), 70th to 75th (was 60th), 60th to 65th (its general trivia link removed), virtual team building to virtual trivia (was team trivia), birthday party games for adults to the new adults ideas page (its 40th link removed; the new page links the 40th).
  - **After merge, request indexing:** https://tadamevents.com/blog/birthday-party-ideas-for-adults/ , https://tadamevents.com/blog/25th-birthday-ideas/ , https://tadamevents.com/blog/65th-birthday-ideas/ , https://tadamevents.com/blog/75th-birthday-ideas/ , https://tadamevents.com/blog/virtual-trivia-games-for-work/
- **Next batch candidates:** St. Patrick's Day trivia (live Jan 17 to Feb 17), UK Mothering Sunday (March 7, 2027) by mid-February, 35th and 45th birthday ideas.

## Blog game card (2026-12-01, PR feat/blog-game-card)
Every article now has a "try one question" game card after the 3rd H2 (host on the studio stage, the reader answers, the host's bubble) and a new end box with "Create your game" to `/create`. Before this, no article linked to `/create`. Event-specific cards (frontmatter `gameCard`) for the five articles with the best first signals (pass the parcel, friendsgiving, general knowledge trivia, graduation, sweet 16) a second batch of six chosen from the same data (60th birthday, how well do you know me, Hanukkah games, 30th birthday, 50th anniversary, Christmas trivia), and then all the other published articles at Tanya's request (45 in all; the hidden bar mitzvah article has none). Eight hosts: the five /create hosts plus Santa, the superhero and the older woman, whose 16:9 frames were built from the homepage portraits with `tools/brand/blog-host-stage.mjs`. The category defaults in `copy.en.ts` remain as a fallback for new articles. Each article sets `gameCardAfter` (which H2 section the card follows); on 2026-12-01 all 45 were tightened by 6% with `tools/seo/compare_article_seo.py` guarding the SEO elements (see `../history/2026-12-01-blog-game-card.md`). The two landing pages have the card too. **New articles:** add `gameCard` and `gameCardAfter` to the frontmatter. Design: `../superpowers/specs/2026-12-01-blog-game-card-design.md`. GA4: `cta_create_click` with placement `article:<slug>:card|end`, `blog_game_answer`, `demo_modal_open`.

## Next
1. ~~**English only at the root,** plus the site review fixes that need no decision~~ Done in PR #3 (merged 2026-11-24).
2. **Existing articles:**
   - ~~Rewrite trivia, icebreakers, bachelorette and team building~~ Done 2026-11-24.
   - ~~Delete `hanukkah-riddles` and `tu-bishvat-quiz`~~ Done 2026-11-24.
   - ~~Hanukkah games (dreidel) and Hanukkah trivia~~ Done 2026-11-24 (PR 1 of the seasonal batch).
   - ~~Office party, New Year's Eve, pass the parcel (UK)~~ Done 2026-11-24 (seasonal PR 2).
   - 2026-11-24: `bar-mitzvah-attractions` is hidden (`draft: true`, 302 to /blog/). **Tanya decided to hide the bar and bat mitzvah article for now.** Don't rewrite or republish it until she asks.
   - The Tadam sections that still said "send us your stories" or "we build it" (a conflict with the Paddle self-serve wording): 12 articles and one line in `bar-mitzvah-attractions` fixed in PR #17; New Year's Eve, the office party and pass the parcel are fixed in their rewrite PR.
3. **Wave 1 of new articles (January 2027):** all 8 written, in two PRs (1 to 4, then 5 to 8). Seasonal timing: Super Bowl party games should be live by mid-December 2026 to early January 2027 (the game is on Feb 14, 2027); the 40th and 50th birthday articles peak in January.
4. ~~**Wave 2**~~ All 8 merged 2026-11-24 (#19, #22, #27). Cross-links added (#35). Next: Request indexing for the 8 new URLs.
5. ~~**UK set**~~ All 3 merged 2026-11-24: `christmas-quiz-questions` (#26), `mr-and-mrs-quiz-questions` and `hen-party-games` (#29), with link swaps in `newlywed-game-questions` and `bachelorette-party-games`. Next: Request indexing for the 3 URLs.

- 2026-11-28: **Canada added as a market** (Tanya). Search Console showed Canada second after the US in the first days (62 of 371 impressions). Plan and Canadian topics (stag and doe, Canadian Thanksgiving, Canada Day): `canada-plan-2026-11.md`. `research.py --market ca` (2124) added; volume run done 2026-11-28: $0.09 (balance $37.05 to $36.96); shortlist: Stag and Doe Games (by mid-December) and Canada Trivia Questions (by late May 2027).
- 2026-12-03: **Stag and Doe Games** written (`stag-and-doe-games`, PR feat/stag-and-doe-games), with a link in from `stag-do-ideas`. Next for Canada: Canada Trivia Questions by late May 2027.
- 2026-12-07: **Birthday Party Games for Adults** written (`birthday-party-games-for-adults`; targets birthday party games for adults, US 1,900, and birthday games for adults, 1,300; peak January). Headings approved by Tanya 2026-12-06. PR feat/birthday-games-and-90th.
- 2026-12-07: **90th Birthday Party Ideas** written (`90th-birthday-party-ideas`; targets 90th birthday ideas, US 2,400 and UK 720, and 90th birthday party ideas, US 1,000; peak January). Same PR; `80th-birthday-party-ideas` now links to it (replacing its family trivia link), and /create preselects "Milestone birthday" for the 90th.

## Waiting for Tanya
(Settled on 2026-11-24 and removed from this list: the contact route, now "Create yours" to /create and hey@tadamevents.com (PR #13); prices, $99 per game (PR #13); the privacy, terms and refund pages (PR #12); the test email.)
- **Google Analytics:** check GA4 Realtime on the live site, mark key events (`launch_list_submit`, `cta_create_click`), and confirm in GA4 Admin: data retention 14 months, Search Console linked, Ilan added. Details in `../history/2026-11-25-google-analytics.md`.
- **Paddle review:** the wizard and checkout at `/create`, and a lawyer's review of `/terms` and `/privacy`, before the live account and the website submission. See "Paddle review status" above.
- **Request indexing in Search Console** (URL inspection, then Request indexing). Google allows about 10 a day, and the quota ran out on 2026-11-24 and again on 2026-11-25, so continue on the next days in this order. Since the sitemap was resubmitted on 2026-11-25, Google also finds these pages on its own; the requests only move them up the line. Bing has all 43 already (2026-11-25), so this list is for Google only. Tick each one off here when done. The session "Tadam US: Search Console indexing" keeps this list.
  - **Already requested on 2026-11-24:** the home page, /blog/, `40th-birthday-party-ideas`, `50th-birthday-party-ideas`, `bachelorette-party-games`, `bridal-shower-games`, `bridal-shower-trivia-questions`, `general-knowledge-trivia-questions` (per `docs/history/2026-11-24-parallel-sessions.md`).
  - **2026-11-26:** Tanya requested 10 URLs (Day 1 except `hanukkah-trivia`, plus `how-well-do-you-know-me-questions`); quota ran out after that. Next: `hanukkah-trivia` first, then the rest of Day 2. Always list the remaining pages as full https://tadamevents.com links.
  - **Checked with URL inspection on 2026-11-28:** every older article is now "URL is on Google" (including hanukkah-trivia, christmas-quiz-questions and all of Day 2 to Day 4 above), except `family-reunion-games`. All of the pages below were requested by Tanya by 2026-11-30, so nothing is open:
    - [x] https://tadamevents.com/blog/valentines-day-party-ideas/ (new 2026-11-28)
    - [x] https://tadamevents.com/blog/galentines-party-ideas/ (new)
    - [x] https://tadamevents.com/blog/pub-quiz-questions/ (new, UK 14,800 a month)
    - [x] https://tadamevents.com/blog/80th-birthday-party-ideas/ (new)
    - [x] https://tadamevents.com/blog/70th-birthday-party-ideas/ (new)
    - [x] https://tadamevents.com/blog/stag-do-ideas/ (new, UK)
    - [x] https://tadamevents.com/blog/family-reunion-games/ (inspected 2026-11-28: not on Google)
  - **Landing pages (PR #93, live 2026-11-28):**
    - [x] https://tadamevents.com/party-trivia-game/
    - [x] https://tadamevents.com/compare/jackbox-kahoot/
    - [x] https://tadamevents.com/blog/stag-and-doe-games/ (URL inspection 2026-12-10: "URL is on Google"; Tanya requested indexing the same day)
    - [x] https://tadamevents.com/blog/birthday-party-games-for-adults/ (URL inspection 2026-12-10: "URL is on Google"; Tanya requested indexing the same day)
    - [x] https://tadamevents.com/blog/90th-birthday-party-ideas/ (URL inspection 2026-12-10: "URL is on Google"; Tanya requested indexing the same day)
    - Add new articles here as their PRs merge.
  - **Still not on Google (URL inspection, 2026-11-30): request again with the trailing slash.** Both were last inspected without the slash (a redirect), so the earlier request may not have counted. Tanya's quota was used up on 2026-11-30.
    - [ ] https://tadamevents.com/blog/stag-do-ideas/ ("Discovered, currently not indexed")
    - [ ] https://tadamevents.com/compare/jackbox-kahoot/ ("Discovered, currently not indexed")
    - The other 49 of the 51 sitemap pages were "URL is on Google" on 2026-11-30.
  - Never request deploy-preview addresses (`deploy-preview-<n>--tadam-us.netlify.app`): they are outside the Search Console property and Netlify serves them with `noindex`.
  - Optional, after the list above: request the 6 already-requested articles again, since their Tadam paragraph changed in PR #17 and PR #24 removed Israel references. Google recrawls on its own, so this can wait.
  - Never request redirected or hidden addresses: `hanukkah-quiz`, `new-years-eve-at-home`, `office-holiday-toast`, `team-building-day-ideas`, `hanukkah-riddles`, `tu-bishvat-quiz`, `bar-mitzvah-attractions` (hidden).
- **The wizard at /create:** built on 2026-11-26 (branch `feat/create-wizard`, see `../history/2026-11-26-create-wizard.md`): English wizard ported from the tadam-il draft, Basic or VIP on the order card, orders in Netlify Blobs, Paddle checkout with automatic order matching. Waiting for Tanya: review on the deploy preview, Paddle sandbox keys, and the final events, hosts and questions.
- **A second demo** (a wedding or a 40th) to match the main US searches. Optional.
- **Demo video:** the home page hero shows "Play GTA VI" as an answer (a real game title). Consider re-recording that question.
- **A weekly article task** for this site, like the Israeli one. Only if Tanya wants it.

## B2B landing page (2026-12-19)
- New `/team-building-trivia/` (PR open, not merged). URL picked from data: "team building trivia" US ~110 a month vs no volume for corporate event trivia; `/team-building-trivia/` not built. After merge, request indexing: https://tadamevents.com/team-building-trivia/ . Open product questions (business use in the terms, invoices, 600+ players) are in `../history/2026-12-19-team-building-trivia-page.md`.
