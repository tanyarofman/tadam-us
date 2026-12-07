# 2026-12-07: two birthday articles (games for adults, 90th)

Written by the one-time scheduled task "tadam-us-birthday-articles", from the headings Tanya approved on 2026-12-06 (`docs/seo/headings-birthday-2026-12-06.md`). One PR, branch `feat/birthday-games-and-90th`, not merged.

## What was written
- `birthday-party-games-for-adults` (25 games): targets birthday party games for adults (US 1,900) and birthday games for adults (1,300). The approved 9 H2s, one table (game, group size, prep time, best for), game card with host `noa`. Links: 40th, 50th, 60th, `/`, `/#demo`.
- `90th-birthday-party-ideas` (25 ideas): targets 90th birthday ideas (US 2,400, UK 720) and 90th birthday party ideas (US 1,000). The approved 10 H2s, one table (idea, energy for the guest of honor, prep, works at home), game card with host `older-woman`. Themes from 1937 (and a note for those born in 1936). Links: 80th, 70th, how well do you know me questions, `/`, `/#demo`.
- `80th-birthday-party-ideas` now links to the 90th, replacing its link to `family-trivia-questions` (kept `/`, `/#demo`, 70th, 60th).
- `src/lib/create-link.ts`: 90th added to the round-birthday regex, so its Create buttons preselect "Milestone birthday". The games article falls through to "birthday".

## Sources added (all opened on 2026-12-07)
National Institute on Aging (hearing loss), Merriam-Webster (nonagenarian), Britannica (Golden Gate Bridge 1937; George VI crowned May 12, 1937), Mayo Clinic (laughter and stress). Reused: Toastmasters (toast length), Berkeley Greater Good (36 questions). Left out: the White House birthday greeting for older Americans (the age rule wasn't on the page).

## For Tanya
- Review both deploy previews; merge only when approved. They should be live in December for the January peak.
- After merge: Request indexing for both URLs in Search Console (listed in `status.md`).
