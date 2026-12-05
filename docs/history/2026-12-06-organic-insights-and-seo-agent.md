# 2026-12-06: organic insights, birthday push and a recurring SEO check

## What happened
- Tanya asked for insights from organic Google search. Read live: Search Console to Dec 3, GA4 to Dec 5. Numbers and findings: `docs/seo/status.md`, "Organic snapshot, read 2026-12-06".
- Headline: 41 clicks and 6,760 impressions so far (position 49), impressions plateaued after Dec 1; pass the parcel brings 44% of clicks; virtual team building gets the most impressions and no clicks; birthdays are closest to page 1; the UK has 3x the CTR of the US; Google organic readers engage well (3m10s) but nobody has answered a game card or clicked Create yet; Bing "organic" is bots.

## Decisions (Tanya)
- **Stop investing in remote/virtual team building.** No new or expanded team-building articles.
- Birthdays first: push the 60th, 70th and 80th toward page 1; consider new birthday articles after research.
- **Exclude Ilan's own visits from GA4** (not his GA4 access, which stays). Done with a `?team=1` device flag, because the home-IP rule doesn't cover him.
- A recurring agent should read the data every few days and propose improvements, with DataForSEO available to it.

## Done
1. PR `feat/organic-dec6-birthday-push`: 70th seoTitle and description target "70th birthday ideas" (US 5,400 vs 2,400); 60th gets a "60th birthday ideas for dad" (UK 2,900) and mom paragraph; pass the parcel (the strongest page) links to the 60th; `?team=1` internal-traffic flag in `src/components/Analytics.astro`; status.md snapshot; research data.
2. The 60th title stays: it changed on 2026-12-02 (PR #114) and needs time to be measured.
3. GA4: custom dimension "Placement" (event, parameter `placement`) registered. Checked: the Internal Traffic data filter excludes `traffic_type = internal`, which is what the flag sends.
4. The game card event was tested on the live site: `blog_game_answer` reaches GA4 (204), so 0 answers means no reader answered, not a bug. Card placement unchanged until 150+ organic blog sessions.
5. DataForSEO: birthday volumes (US, UK) and questions for 3 topics, $0.29 (balance $34.04 to $33.75). Almost every birthday search peaks in January.
6. Two new articles, headings approved by Tanya the same day (writing on 2026-12-07): `docs/seo/headings-birthday-2026-12-06.md` (birthday party games for adults; 90th birthday party ideas).
7. Scheduled task "tadam-us-seo-check" in Tanya's desktop app: every 3 days at 09:30, reads Search Console and GA4 in Chrome, DataForSEO up to $1 a run, compares with the previous run, proposes up to 5 changes in Hebrew, never edits, commits or deploys. Reports: `~/projects/tadam-us-seo-checks/` (baseline 2026-12-06.md).

## Open
- The two birthday articles: written on 2026-12-07 by a one-time scheduled task, in a PR for Tanya's review; they must be live in December for the January peak.
- Ilan: after the PR is merged, open https://tadamevents.com/?team=1 once on each device he uses.
- Tanya: open the scheduled task in the desktop app and click "Run now" once to pre-approve Chrome and the tools, so later runs don't pause.
