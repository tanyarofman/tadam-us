# Manual game delivery and paid revisions

Ilan clarified that game production remains manual: paid order emails provide the
brief, he asks Codex to build the game, and he later explicitly asks Codex to send
the customer email. That email contains one private delivery-page link with host,
participant and editor links. No automatic AI production or ready email is wanted.

Editor Update Game submits a manual production request and emails the team after
any required payment. The old playable game remains unchanged until publication.
Basic includes two updates and eight question slots; VIP four and twelve. More
updates cost $19 each. More question slots cost $9 each. Ilan explicitly confirmed
that extra slots are permanent for the game and are not charged again on later
edits. Both charges combine when applicable. These new instructions supersede
the earlier strict 8/12-question and 2/4-update stop limits in the editor.

Implemented private delivery/editor pages, all four question forms, media and song
editing, server validation, frozen revision quotes, one-time Paddle transaction
creation, verified webhook settlement, atomic quota accounting, team emails with
full before/after scripts, retry processing, and a manual registration/publication
CLI. The existing game player is reused via its host/participant short codes.
No customer game or paid order was created as part of development.

The creator gallery now accepts three photos/videos, with video previews and
retained descriptions. Requested labels are “Add photos/video to your game” and
“Add media”; event-specific titles use pictures/videos. Chunked private uploads
avoid the existing 4 MB multipart order limit, with a 15 MB per-file cap. Emails
include download links. Custom-host images remain image-only.

Character caps were measured from Tom, Friends, Homer and Eleven’s English demos
with 10% headroom. Provenance, configuration and the manual operator workflow are
in docs/game-editor.md. No Base44 production code or Hebrew repository was changed.

This work is for a draft PR/preview. Not merged or deployed to production. Before
release, configure GAME_ADMIN_KEY, PADDLE_API_KEY and PADDLE_GAME_PRODUCT_ID and
complete a real sandbox checkout/webhook test. External Base44 game expiration
and cleanup remain part of manual production rather than being claimed by the
new Netlify wrapper.

Validation: production build passes (58 pages); Astro check has zero errors and
only the existing Person.astro hint. All 35 unit checks and 72 creator/editor/
payment-hold browser checks pass across Chrome, Firefox, mobile Chrome and mobile
WebKit. Tests cover permanent slots, combined charges, private links, canceled
checkout, frozen requests, duplicate and altered payments, retrying notification,
publication retries, media validation/range delivery and persisted video captions.
Visually inspected desktop editor and mobile payment confirmation. Safari uploads
use ArrayBuffer chunks; the payment confirmation dialog closes before opening
Paddle so the native modal cannot block Paddle’s checkout overlay.
