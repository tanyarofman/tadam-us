# 2026-12-18: Germany (German), SERP check and keyword suggestions

## Why
The volume round (`2026-12-18-intl-market-volume.md`) showed Germany as the strongest new market. Tanya approved about $0.45 for a SERP check and a suggestions run before any decision about a German section.

## Done
- `tools/seo/research.py`: every run now reads the account balance (free call) before and after, and prints requests sent, cost reported by the API, and the balance drop. It flags a drop larger than the reported cost.
- SERP, 10 head terms, `de-de`, mobile: `docs/seo/data/serp-de-de-2026-12-18.csv`. 10 requests, reported $0.0252, balance drop $0.0252.
- Suggestions, 8 seeds, `de-de`: `docs/seo/data/suggestions-de-de-2026-12-18.csv` (1,855 keywords). 8 requests, reported $0.3194, balance drop $0.3194.
- Spent this session: $0.3446. Balance $27.31 before, $26.97 after. Spend for 2026-12-18 in total: $1.0646 (balance $28.03 to $26.97).

## Balance mystery: very likely solved
The volume round reported $0.36 but DataForSEO's daily total was $0.72 (balance $28.03 to $27.31). A second, uncommitted write-up of the same research sits in the main checkout (`docs/history/2026-12-18-international-volume-check.md`, branch `chore/seo-markets-es-mx-br-de`, not in git). It records the same starting balance ($28.03), the same four markets and four volume calls ($0.36), but with a different translation of the seed keywords: only 4 to 9 of the 25 terms per market are shared with the merged set, and the shared terms have identical volumes. Its CSVs were written at 11:19 local. So two sessions ran the volume round in parallel, 8 calls at $0.09 = $0.72, which is exactly DataForSEO's daily total. The retry path of `research.py` was not the cause. (Not proven to the cent: I could not read the other session's timestamps, but nothing else fits.) The new balance logging would have shown this.

## Second seed set (kept, nothing wasted)
The other session's data is saved as `docs/seo/data/volume-<market>-set2-2026-12-18.csv` and `seeds-<market>-set2-2026-12-18.txt` (the first set is the merged PR 131 data). Together they give about 50 distinct translated terms per market. What set 2 adds:
- Germany: Babyparty Spiele 3,600, Spiele für Hochzeit 2,900, Partyspiele Erwachsene 2,400, Teamevent Ideen 1,300, 60. Geburtstag Spiele 1,000, Junggesellinnenabschied Spiele 720, 50. Geburtstag Spiele 590, Quiz selber erstellen 390. Babyparty Spiele and Partyspiele Erwachsene are not in the first set or in the suggestions run.
- Brazil: jogo de perguntas e respostas 8,100 (generic quiz), quiz personalizado 320, jogos para despedida de solteira 260, quiz dos noivos 110.
- Mexico: juegos para cumpleaños 590, preguntas y respuestas para jugar 480, juegos para bodas 210, quiz de novios 50.
- Spain: preguntas de trivia 880; everything else under 330.
- Personalized-game terms are about zero in set 2 as well (trivia personalizada 0, quiz de novios 20 to 50), which confirms the first set.
- Set 1 had one large figure not in the summary: Brazil "brincadeiras para chá de bebê" (baby shower games) 14,800, the biggest event term in Brazil. Germany's Babyparty Spiele (3,600) is the same topic.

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
- The main checkout still has the other session's uncommitted files and a modified `tools/seo/research.py` on `chore/seo-markets-es-mx-br-de`; they are now covered by PR 131 and this PR, so that branch can be discarded (Tanya's call).
- Ask before more research spend. Candidates: SERP for the 10 long-tail terms above (about $0.03), questions for 2 seeds (about $0.08 each).
