# Manual game publishing and package enforcement

Scope: implement question-video playback, verify paid package limits, configure
manual publishing and test the hosted workflow. Paddle configuration remains with
Tanya. Expiration and deletion are manual; removed the scheduled media cleanup
and automatic date-based access rejection from PR #101.

## Backend and player

Shared Shtoot changes are recorded in
`../patches/2026-11-29-shared-game-backend.patch`. The shared checkout is unversioned,
so originals were backed up outside this repository before edits.

- `video-choice` plays uploaded video after question narration and before the
  countdown. Uses the existing synchronized media state, pause/resume and replay;
  keeps the question visible, uses contain sizing, and never mirrors the upload.
  Participant phones get four answers without receiving the host video URL.
- Published content carries server-derived package, question-slot entitlement,
  order ID and script hash. Basic allows 100 concurrent participants; VIP 600.
  Duplicate/reconnected identities use one slot. Simultaneous last-slot joins,
  stale heartbeats, and restored rooms cannot bypass capacity. Existing legacy
  games/demos keep their earlier allowance.
- `tadamManualPublish` requires an authenticated Base44 app admin and writes via
  the service role; entity RLS remains closed. The publication key allows retry
  recovery, not rewriting an already published backend project.
- Netlify verifies produced game content against the paid entitlement before
  switching delivery links. The CLI creates a new backend project per revision.
- Fixed Netlify's original-URL function rewrite handling and preserved existing
  demo host/guest room routes alongside the new customer routes.

## Configuration and deployment

- Netlify `tadam-us`: distinct `GAME_ADMIN_KEY` values in Production and Deploy
  previews, Functions scope, marked secret. Local copies are outside Git, mode0600.
- Base44: GameRoom actor, manual publish function and shared player site deployed.
- US delivery/editor changes remain on draft PR #101 and its deploy preview.
  They have not been merged to the US production site. No Paddle settings changed.

## Verification

- Shared backend: 299 unit checks plus actual SQLite recovery checks passed.
- US service: 39 checks passed; Astro check has zero errors/warnings and the
  pre-existing Person.astro hint. Build generated 58 pages.
- Editor browser suite: 16 checks passed in desktop Chromium/Firefox and mobile
  Chromium/WebKit, including media replacement and simulated paid add-on handoff.
- Hosted player: video playback, pause/resume, contain sizing, no mirroring and
  countdown checked in Chromium mobile, Firefox desktop/mobile and WebKit desktop.
- Isolated test fixture in `orders-test`; no real payment, paid AI/media generation,
  customer record mutation or customer-ready email. Used existing English demo
  narration and a generated three-second blue test video.
- Published the test game through the authenticated CLI; opened its private hub.
  Firefox editor uploaded a replacement video and submitted an included update.
  The team email arrived at hey@tadamevents.com with before/after JSON attached.
  Before manual republication, the playable script remained at revision1.
- Full hosted playthrough passed with a Chromium desktop host and WebKit mobile
  participant: video question, pause/resume, answer scoring, normal question,
  final leaderboard, no browser runtime errors.
- Manually published revision2: same original private delivery key, new host/guest
  destinations, one edit consumed, pending request cleared. Retrying publication
  is idempotent. Host capability cannot read the editor. Anonymous publication403.

Private QA inputs, links and screenshots are kept only in the local Shtoot output
folder `manual-game-workflow-20261129`. Do not commit those credentials or send the
internal QA delivery link to customers. Retire/delete test artifacts manually.

Remaining before the US release: Tanya's Paddle credentials/configuration, real
sandbox extra-slot/update checkout and webhook verification, then merge/deploy PR101.

## Follow-up: participant limits and video controls

At Ilan’s request, removed package-specific 100/600 participant admission checks.
The existing general platform safeguards remain. Question-slot/payment validation
is unchanged. Verified locally that Basic/VIP rooms admit guests beyond their
former package caps, including reconnects and restored rooms.

Question videos already have no native or separate playback controls. They play
automatically and pause/resume only with the host’s game-wide controls. No video
UI change was needed. The shared GameRoom actor was redeployed with the cap removal.

## Production release with paid extras disabled

Ilan authorized publishing the ready workflow before Tanya completes Paddle.
Added an explicit `PADDLE_GAME_UPDATES_ENABLED` gate (false in production),
server enforcement and a recoverable editor message for paid extras. Included
updates, delivery, media uploads and manual publishing remain available. Existing
initial-order checkout is unaffected. Enable paid extras only after the real
sandbox checkout/webhook checks, then redeploy.
