# UTM convention and analytics events

Decided 2026-12-19 (organic plan, section 7). Every link we place outside the site carries UTM tags, so GA4 and the order email ("first: reddit / community (wedding-thread)") show which channel and thread produced a visit, a game start and a sale.

## The tags
All lowercase, words joined with hyphens, no spaces.

| Tag | Rule | Examples |
|---|---|---|
| `utm_source` | The site or list the link sits on | `reddit`, `quora`, `facebook`, `pinterest`, `linkedin`, `alternativeto`, `saashub`, `producthunt`, `indiehackers`, `haro`, `partner-<name>`, `newsletter-<name>` |
| `utm_medium` | The kind of channel | `community`, `social`, `directory`, `pr`, `partner`, `email`, `guest-loop` |
| `utm_campaign` | The topic or thread, so one thread is one campaign | `wedding-thread`, `50th-birthday-answer`, `kahoot-alternative`, `launch-2027-01` |
| `utm_content` | Optional: which link or pin variant | `profile-link`, `pin-2000s-a` |

Example: `https://tadamevents.com/wedding-trivia-game/?utm_source=reddit&utm_medium=community&utm_campaign=wedding-thread`

Rules:
- Link to the page that matches the question (a use-case page or an article), not always the homepage.
- Never put personal data in a link. Never tag links between pages of this site (it overwrites the real source).
- Pinterest pins: `utm_source=pinterest&utm_medium=social&utm_campaign=<pin-board-or-batch>`.
- Guest loop (end-of-game screen, post-event email): `utm_medium=guest-loop`, `utm_source=game-end` or `post-event-email`.
- Keep a log of tagged links per channel in the channel's own notes (for example `docs/pinterest/`), so a campaign name is never reused for a different thread.

## How it is recorded
`src/lib/attribution.ts` stores the first and last non-direct visit (source, medium, campaign, landing page) in the browser when cookies are allowed, and writes it into the order ("source" field in the order email). It also adds it to GA4 events (below).

## GA4 events (checked 2026-12-19)
Sent by `track()` in `src/lib/analytics.ts` (and `trackPurchase`). Funnel from the organic plan, mapped to what exists:

| Plan name | Event in the code | Where |
|---|---|---|
| demo_play | `demo_modal_open` (watch the recorded demo) and `demo_open_big_screen` (open the playable demo game) | homepage, blog articles, landing pages |
| create_start | `create_start` (picked an event and moved on to the name screen) and `cta_create_click` (any Create button, with `placement`) | /create, all pages |
| checkout | `create_checkout_open`, then `create_paid` when Paddle confirms | /create |
| purchase | `purchase` (GA4 standard ecommerce event, with the order id, value and currency) | /create |

Inside /create, one event per screen, sent the first time in a visit that the visitor moves on to it (since the PR of 2026-12-22; a page load, refresh, going back and a restored draft do not count): `create_start` (name), `create_reach_questions`, `create_reach_juicy`, `create_reach_photos`, `create_reach_host`, `create_preview` (preview, by `status`), `create_reach_payment`, `create_order_submit`. Compare users, not event counts. "That's enough" jumps from the questions to the photos, so photos can be higher than juicy. `create_start` was not sent by the six-step creator before this fix.

Other events: `create_step` (every screen shown, page loads included), `create_preview`, `create_order_submit`, `create_order_error`, `create_checkout_error`, `create_complimentary`, `pricing_view`, `faq_open`, `blog_game_answer`, `blog_game_name`, `cta_contact_click`, `blog_contact_click`, `pinterest_save_click`, `launch_list_submit`.

Parameters:
- `placement` (set from `data-source`): where on the page the click was, like `wedding-trivia-game:hero` or `article:60th-birthday-party-ideas:end`.
- `page` (added 2026-12-19, every event): the path the event happened on, so every event can be split by landing or money page.
- `entry_page`, `entry_source`, `entry_medium`, `entry_campaign` (added 2026-12-19, on `create_*` and `purchase` events, only when the browser allows storage): the page and channel the visitor first came in through, so a sale can be tied to the page that started it.

Registered in GA4 on 2026-12-19 (property tadamevents.com, Admin, Custom definitions, event scope): `page` as "Event page", `entry_page`, `entry_source`, `entry_medium`, `entry_campaign`. `placement` ("Placement") and `status` ("Preview status") were already there. Data appears in reports 24 to 48 hours after the PR is live.

## Reading it
- Which page starts games: `create_start` by `entry_page`.
- Which channel sells: `purchase` by `entry_source` / `entry_campaign` (GA4 Traffic acquisition shows the same through its own UTM handling).
- Which button works: `cta_create_click` by `placement`.
- Do not stop a channel on clicks alone: compare with `create_start` and `purchase`.
