# Manual game delivery and customer revisions

Before writing or reviewing a customer script, follow [the English game-writing
guide](game-writing.md), including its media-count check and owner-edit preferences.

The customer’s paid order still emails the team with the complete brief. Gallery
uploads now support three photos/videos, up to 15 MB each. Large media travels in
1 MB chunks to Netlify Blobs, and the email includes private download links.
Custom host uploads remain images. No AI generation or customer-ready email is
started by this feature.

## Delivery

After manually producing and checking an English game in the existing game
backend, register its editable script and existing Base44 short host/guest codes.
The order ID is also the customer-facing game ID. The initial registration returns
one private URL, `/game/TD-...#<owner key>`, whose page contains:

- `/host/TD-...#<separate host key>`
- `/editor/TD-...#<owner key>`

The delivery page has only Host Game and Edit Game. Guests join using the QR code
on the host screen; the public `/play/TD-...` route remains available.
Only the participant URL should be shared with guests. Host/editor access requires
private keys; knowing the game/order ID does not reveal the script or answers.
The new host/play routes embed the existing game, preserving its player behavior.
Existing H/P short-code URLs still proxy to the existing backend.

No email is sent when registering or publishing. When Ilan explicitly asks to send
the delivery email, send the single private game-page link from the saved output.
Do not put that link, a customer script, or a key in Git or a PR description.

For an explicitly authorized ready email, POST to `/api/game-ready` with the
publishing admin bearer key and JSON `{id, token, revision}`. `token` is the owner
key from the saved private delivery URL; `revision` must match the checked,
published game. Keep these values in a private file or process memory. The server
sends the buyer one branded email with Host Game/Edit Game instructions and the
single private delivery link. The mail credential stays inside Netlify.

The action rejects drafts, pending production, mismatched order emails and stale
revisions. A durable per-revision receipt and Resend idempotency key prevent
repeat sends. Retry the identical request after a transient error; an uncertain
attempt older than 23 hours requires checking Resend before proceeding. Neither
publication nor opening a customer page triggers this endpoint.

Ready emails use the owner's preferred original design: a white card, simple
Arial typography, an inline yellow game button and concise host/editor instructions.
The payment-confirmation design is separate. If the owner explicitly requests another email,
add a unique, stable `resendId` (8–64 lowercase letters, digits or hyphens) and a
`resendReason` to the same admin request. Reuse that ID on retries. Each resend
keeps its own receipt and the original email's receipt; a template change alone
does not send another email or consume an edit.

## Configuration before production

Existing `RESEND_API_KEY`, `ORDER_EMAIL_TO`, `ORDER_EMAIL_FROM`,
`PADDLE_WEBHOOK_SECRET`, and public Paddle checkout settings are reused.
Server-only additions:

- `GAME_ADMIN_KEY`: a new random secret of at least 32 characters; authenticates
  manual registration/publication. Never place it in a browser or a public env var.
- `PADDLE_API_KEY`: permission to create, read and update transactions, for the
  same sandbox/live account as the checkout client token and webhook destination.
- `PADDLE_GAME_PRODUCT_ID_BASIC` and `PADDLE_GAME_PRODUCT_ID_VIP`: the existing
  approved Tadam! Basic game and Tadam! VIP game products (`pro_...`). Extras are
  charged under the product the customer bought (`game.package`). The server
  creates one-time, non-catalog prices for that product; no recurring
  subscription or new paid service is introduced.

Paid extras are disabled for the initial production release using the Functions-only
`PADDLE_GAME_UPDATES_ENABLED=false` setting. The editor explains that paid extras
are not available yet and lets the customer keep editing. Included updates remain
available. Direct API calls cannot create paid transactions or consume credits
while the switch is off, even if Paddle credentials are added.

When Tanya finishes configuration, test real sandbox checkout/webhooks for extra
questions and updates, then explicitly set `PADDLE_GAME_UPDATES_ENABLED=true` in
the tested environment and redeploy. The server also requires the API key and
product ID. Existing initial-order checkout is independent of this switch.

Reference: [Paddle custom transaction prices](https://developer.paddle.com/build/transactions/bill-create-custom-items-prices-products/).

## Register a manually produced game

Create a private JSON file outside Git:

```json
{
  "id": "TD-ORDERID",
  "hostCode": "Hxxxxxxxxxxxxx",
  "guestCode": "Pxxxxxxxx",
  "script": {
    "title": "Alex Birthday Party Quiz!",
    "opening": "Welcome to the party!",
    "ending": "Thank you for playing!",
    "questions": []
  }
}
```

Fill `questions` with the actual script (minimum one). Each question has a unique
`id`, `type`, `question`, four `options`, zero-based `correct`, `reveal`, and optional
`transition`. The four supported types add these fields:

| Type | Additional fields |
| --- | --- |
| `text` | None |
| `media` | `mediaType`: `image` or `video`; `mediaUrl` |
| `song` | `youtubeUrl`; `startTime` in seconds |
| `movie-ghost` | `imageUrl` (before), `originalImageUrl` (after) |

Media URLs must be HTTPS or authenticated uploads returned by `/api/game-media`.
Uploaded media URLs in revision emails are expanded to the originating site,
including its deploy preview. Download the requested material when producing the
revised game.

```sh
# Set secrets through the shell environment, never command-line arguments.
# Use the deploy preview origin when testing. Production is the default.
GAME_API_ORIGIN=https://deploy-preview-N--tadam-us.netlify.app \
  node scripts/game-admin.mjs publish /private/game.json /private/delivery.json
```

The command verifies the existing order is paid and uses its authoritative
package. It does not take a caller-supplied package or trust a browser payment
success event. The output file is created with permissions 0600 and must be kept
for later delivery. Its key is saved locally before registration; retry the same
command with the same files if the request loses its response. Publication is
idempotent for the same initial key or revision request ID.

## Updates and payment

Basic includes 8 question slots and 2 submitted updates; VIP includes 12 slots and
4 updates. Customers can add beyond either package. The server calculates an
itemized quote when Update Game is clicked:

- $19 for an update after all included updates are used.
- $9 per newly purchased extra question slot. Slots stay with the game, including
  when a question is removed and added again. They do not change its package,
  host permission, participant allowance, or expiration.
- Both amounts are combined when applicable; checkout adds taxes. No subscription.

An included update is consumed on confirmed submission, not on a draft change or
an abandoned checkout. A paid update is submitted only after the signed Paddle
webhook matches the exact server-created transaction, USD prices and quantities.
Client-reported amounts, discounts, different transactions, and mismatched items
cannot grant credits. A game retains its latest submitted request while the buyer
keeps editing from that script, even before receiving a newly produced game.
Every confirmed new submission consumes another included update or incurs the
normal extra-update price. Opening the editor, saving locally and canceling a
quote consume none. An unpaid quote is stored separately as `updateDraft`;
canceling it preserves the last submitted request. A successful submission
archives and supersedes the old request, and only the current request can be
published. The existing published game stays playable. Checkout cancellation first
cancels the transaction on Paddle, preventing payment of an obsolete quote.

The revision and quota change are saved atomically. Email retry does not consume
another update or add slots again. The team gets the full previous/requested
scripts, changed/removed question IDs, media references, payment and request IDs,
including the request being replaced. Browser drafts are tied to the current
editor version so stale local saves cannot replace a newer submitted script.
A five-minute scheduled function retries failed team notifications. Resend uses
one idempotency key per request. Paid webhook retries after publication are also
recognized from the archived revision.

After manually producing the revision, publish with the same JSON shape plus
`requestId` from the email, and the new/current host and guest codes. This replaces
the published script and destination codes, clears the request, and preserves the
customer’s original private delivery URL. Production may publish a corrected
script within the paid slot allowance; it need not be byte-identical to the request.
Do not modify the existing player behind its short code until the new game is ready.

For an existing editor-only `draftOnly` record with a submitted request, first
production follows the same verified publication path. It clears `draftOnly`,
sets the published status and expiration from the plan, and preserves the owner
key and consumed updates. A later unpaid quote can remain open during publication.

## Limits and data lifecycle

`shared/game-rules.mjs` is shared by the browser and server. Character limits are
the maximum of the four English demos plus 10%, rounded up. Song question and
resume narration are measured together; reveal and transition are separate.
`docs/game-editor-limits.json` records provenance and measured maxima. Recompute:

```sh
node scripts/measure-game-limits.mjs /path/to/Shtoot/content
```

Limits: title 51, opening 280, ending 307, question 97, answer 32, reveal 215,
transition 26. A 100-question technical safety ceiling is separate from the
package’s paid allowance. The initial script cannot exceed the purchased package;
extra slots are purchased through subsequent editor updates.

Game expiration and deletion are manual. The advertised 30/120-day date is
metadata only; neither access nor media are automatically expired or deleted.
There is no scheduled deletion function. Retiring a record uses `retiredAt`;
remove the underlying Base44 game and source/production media manually as well.

## Produce and register a finished English game

The `GAME_ADMIN_KEY` is configured separately for Production and Deploy previews,
Functions scope only. Local values are kept outside Git in the owner's private
configuration directory. Do not expose them in terminal output or client code.

`node scripts/produce-game.mjs <reviewed-game.json> <private-output.json>` accepts
`id`, optional `requestId`, `script`, and finished player `content`. Set
`GAME_BACKEND_DIR` to the shared game checkout, `GAME_API_ORIGIN` to the target
site, and `GAME_ADMIN_KEY` for that environment. Base44 CLI must already be logged
in with admin access. The command does not generate media or send customer email.

Before writing the backend, the server checks the paid order, submitted revision,
and purchased question slots. The resulting entitlement is stored with the game.
Participant admission does not enforce the advertised 100/600 package limits.
The existing platform-wide connection/storage safeguards remain. Question slots
and edit credits are still checked against the paid order.
Registration verifies the actual backend content, package, script hash, question
count, question types/options, and participant link before switching delivery links.

A video question uses `kind: "video-choice"` and `questionVideoClip` (unique id,
HTTPS URL, measured durationMs, empty cues). Narration plays first, then the video
in the question-media area without mirroring/cropping, then the answer countdown.
The video has no separate playback controls; it plays automatically and follows
the host’s game-wide pause/resume control. Guests answer
from their phones; only the host receives the video asset URL.

The CLI persists its private credentials and project identity before registration,
so retries use the same output file. Each revision creates a separate backend
project; the prior playable game remains unchanged until registration succeeds.

The Base44 endpoint `tadamManualPublish` requires an authenticated app admin,
uses the service role internally, and refuses anonymous/customer capabilities.
An already published backend project is immutable through this endpoint; use a
new publication key for a revision. The CLI invokes this endpoint through the
logged-in Base44 CLI. Direct entity writes remain forbidden by the existing RLS.

Shared backend changes are recorded in
`docs/patches/2026-11-29-shared-game-backend.patch`, relative to the Shtoot checkout.
That checkout has no tracked Git history; the patch excludes private QA fixtures,
credentials and generated bundles. Rebuild with `scripts/base44-bundle.mjs` and
`scripts/creator-bundle.mjs` before deploying the GameRoom actor or functions.
