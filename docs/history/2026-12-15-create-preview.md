# 2026-12-15: preview before payment, Create button in the blog header

## Why
Organic read of the day: 78 clicks and 12.4K impressions in 28 days (Nov 23 to Dec 12), average position 35.2 on Dec 11 and 12. In GA4, Dec 8 to 14 had about 63 real sessions and no create click. Tanya: the main goal is that people buy games and create them by themselves.

## Decisions (Tanya)
- A preview before payment in `/create`, written by AI, placed after the host choice. Mockup approved: `docs/mockups/create-preview-step.html`.
- Both pull requests (126 and 127) go live in one production deploy.
- A monthly spend limit of $20 on the Anthropic organization, with an email at $10.

## Done
- **Preview (PR 127):** `netlify/functions/game-preview.mjs` writes three questions with Claude from the visitor's stories. Needs `ANTHROPIC_API_KEY` and `PUBLIC_GAME_PREVIEW=on`, set for Deploy Previews and Production. To turn it off, clear `PUBLIC_GAME_PREVIEW` and redeploy. Limits: 2 per draft, 8 per IP a day, 150 a day for the site.
- Tested on the deploy preview with real calls: 4 to 6 seconds, answers true to the stories, an instruction planted in a story ignored. No order was placed.
- Privacy page: Anthropic added as a processor, dated December 15, 2026. Terms checked in `docs/paddle/ai-vendors.md`.
- The preview panel says "Your full game, sent to your email". The mockup said "within 24 hours", which the site promises nowhere.
- **Blog (PR 126):** "Create your game" button in the blog header, an end button named after the article's subject, pass the parcel adults section, covers for 90th, 21st, 18th and birthday party games.
- Pinterest: four Pins scheduled for Dec 17 to 20 (`docs/pinterest/birthday-pins-2026-12-09.md`).

## Open
- About Dec 22: read the `create_preview` event (ready, answered, short, down) against orders.
- The per-IP and daily limits were not driven to their cap.
- Covers for all-hands and stag and doe.
- The prompt of the scheduled task `tadam-us-seo-check` still says "no team building"; that was reversed on 2026-12-10.
