# Canada: plan (2026-11-28)

Tanya decided on 2026-11-28 to target Canada as well. Search Console showed Canada as the second country for tadamevents.com in its first days (Nov 23 to 26): 62 of 371 impressions, average position 48.6, with no Canadian targeting at all.

## Why it fits with almost no new work
- English Canada searches with the same event words as the US (bridal shower, bachelorette, sweet 16, trivia), so the existing US articles already serve it. Canada is not a separate site or a separate language version: no hreflang, no `/ca/` pages.
- Spelling: the site stays in American English (CLAUDE.md). Canadian readers read it without trouble.
- French (Quebec) is out of scope.

## What is different in Canada (to research, then write)
| Topic | Why it matters | Possible article |
|---|---|---|
| Stag and doe / Jack and Jill / buck and doe | A pre-wedding party for both partners and their guests, common in Ontario. A game about the couple fits it exactly. | Stag and Doe Games and Ideas |
| Canadian Thanksgiving | Second Monday of October (Oct 11, 2027), six weeks before the US one. The US Thanksgiving article can name it, or a short Canadian version. | Mention in `thanksgiving-family-games`; go live by late August 2027 |
| Canada Day (July 1) | Trivia and party searches peak in late June. | Canada Day Trivia Questions |
| Grey Cup (late November) | Canada's football final; the Super Bowl is watched too. | Line in `super-bowl-party-games`, or later |
| Cottage weekends | "Cottage games" is a Canadian summer search. | Later, if the volume is there |

## Next step: data (DataForSEO, about $0.20)
The seed list is `data/seeds-ca.txt` (40 keywords: the main US topics plus the Canadian ones above). Run, from a machine with the DataForSEO login:

```bash
python3 tools/seo/research.py volume --market ca --file docs/seo/data/seeds-ca.txt --out docs/seo/data/volume-ca-2026-11-28.csv
```

Check the balance before and after and log the spend in `status.md`. Then pick the Canadian articles by volume, show Tanya the headings, and write them like the others (US spelling, labeled example scenarios, no prices).

## Small changes that need no data
- The homepage and the event lists already speak to North America. No change needed.
- In Search Console, watch the Countries tab for Canada each month (https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Atadamevents.com&breakdown=country).
