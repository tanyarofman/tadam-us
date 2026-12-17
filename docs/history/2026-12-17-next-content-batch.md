# 2026-12-17: organic read, five new articles

## Why
Tanya asked to check organic performance in Google and work on the next batch of content. Search Console (7 days to Dec 15): 75 clicks, 6.01K impressions, position 38.6, about double the week before. The milestone birthday pages written since late November rank within one to two weeks (21st at 19.0, 90th at 12.1, 80th at 20.3). Birthday searches peak in January, so the next birthday pages must be live in December. Numbers are in `docs/seo/status.md`, "Organic read and next batch (2026-12-17)".

## Decisions (Tanya)
- Approved the headings for five articles (`docs/seo/headings-2026-12-17.md`) and asked to write all five.

## Done
- New articles: `birthday-party-ideas-for-adults` (US 5,400 + 5,400), `25th-birthday-ideas` (US 2,400), `65th-birthday-ideas` (US 1,300, UK 720), `75th-birthday-ideas` (US 1,600), `virtual-trivia-games-for-work` (virtual trivia, Teams, Zoom and Meet games; high CPC). Each passes `tools/seo/check_articles.py` and has a game card and a labeled example scenario.
- `src/lib/create-link.ts`: 25th, 65th and 75th preselect "Milestone birthday".
- Inbound links swapped in five existing articles (listed in status.md), each still at 5 internal links.
- Sources: Medicare (65), Ed Sullivan Show (Beatles 1964), Star Wars (1977), HQ (video game). SSA (403) and the GOV.UK pension age page (no age stated) were not usable, so no retirement ages are given.
- No DataForSEO spend: volumes and SERPs from 2026-12-10.
- Built and checked locally (`npm run build`, 69 pages; the 75th page checked in the browser).

## Open
- One PR and one production deploy when Tanya says so (Netlify credits). The birthday pages should be live before New Year for the January peak.
- After merge: request indexing for the five URLs (status.md).
- Pinterest pins and covers for the new pages.
