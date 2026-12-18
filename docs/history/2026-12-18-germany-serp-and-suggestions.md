# 2026-12-18: Germany (German), SERP check and keyword suggestions

## Why
The volume round (`2026-12-18-intl-market-volume.md`) showed Germany as the strongest new market. Tanya approved about $0.45 for a SERP check and a suggestions run before any decision about a German section.

## Done
- `tools/seo/research.py`: every run now reads the account balance (free call) before and after, and prints requests sent, cost reported by the API, and the balance drop. It flags a drop larger than the reported cost.
- SERP, 10 head terms, `de-de`, mobile: `docs/seo/data/serp-de-de-2026-12-18.csv`. 10 requests, reported $0.0252, balance drop $0.0252.
- Suggestions, 8 seeds, `de-de`: `docs/seo/data/suggestions-de-de-2026-12-18.csv` (1,855 keywords). 8 requests, reported $0.3194, balance drop $0.3194.
- Spent this session: $0.3446. Balance $27.31 before, $26.97 after.

## Balance mystery (volume round, same day)
The volume round reported $0.36 and DataForSEO's own daily total was $0.72 (balance $28.03 to $27.31). The SERP and suggestions runs matched the balance exactly, but neither needed a retry, so they do not settle it. Still unexplained: either a dropped-then-retried request was billed twice, or another process spent $0.36 in the same window. The new logging counts requests sent (retries included) and will show it on the next run that retries.

## Findings
- SERPs are weak. Results are Pinterest (14 hits), Etsy, Reddit, forums (urbia, gutefrage) and small blogs and shops. No dominant publisher. An AI Overview appears on 7 of 10 queries (not on JGA Spiele and the two birthday-idea terms). The DataForSEO keyword difficulty is 0 to 9 almost everywhere, which agrees but is probably too optimistic for German.
- Quiz erstellen is a tool market: onlineexammaker, ahaslides, riddle, Kahoot. The searchers want to build a quiz themselves; a personalized hosted game is a different offer. CPC $1.00 to $1.40.
- Suggestion volumes are Google Ads variant groups: many spellings share one number (for example five spellings of "teambuilding spiele" at 2,400). Do not add them up. Deduplicated roughly: wedding about 25,000, JGA about 19,000, birthday about 22,000 (includes gift ideas, which are not our product), quiz erstellen about 11,000, teambuilding about 5,000. Themes overlap.
- Closest to Tadam: "hochzeitsspiele schuhe" 4,400 (the shoe game, we have an English article), "hochzeitsspiele modern" 2,400, "hochzeitsspiele für gäste" 1,000, "hochzeitsspiele mit dem brautpaar" 720, "hochzeitsspiele wie gut kennt ihr eure gäste" 480, "wie gut kennst du mich quiz erstellen" 210. "Hochzeitsquiz" itself is small (170).
- Largest event queries: "jga ideen für frauen" 4,400 (CPC $1.24), "jga ideen" 2,400, "jga spiele" 1,300, "geburtstagsspiele erwachsene" 880.
- Seasonality (volume round): wedding games peak in May (12,100) and fall to 1,900 in November; JGA peaks January to May; teambuilding is flat.

## Open
- Whether to build a German section at all. It would be a new `/de/` language section on an English-only site (CLAUDE.md says English only at the root), with German copy, hreflang and German legal pages, so it needs Tanya's decision.
- If yes: a first article on "Hochzeitsspiele mit dem Brautpaar" or the shoe game, and one JGA article, then check indexing before more.
- Ask before more research spend. Candidates: SERP for the 10 long-tail terms above (about $0.03), questions for 2 seeds (about $0.08 each).
