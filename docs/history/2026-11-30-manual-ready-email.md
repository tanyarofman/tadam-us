# Explicit buyer-ready email

The owner requested sending the completed game's ready email after simplifying
the delivery page. The existing Resend key is a Netlify secret, so it is only
available to server code. Added an admin-only `/api/game-ready` action that uses
the existing sender and requires the private owner key and exact published
revision. No automatic email trigger was added.

The branded email links to the private delivery page and explains Host Game,
Edit Game and guest joining by the host-screen QR code. Its recipient comes from
the matching paid order and game, not caller input. Drafts, pending production,
retired games and stale revisions cannot be emailed. The stored message and
per-revision Resend idempotency key make retries stable; a durable send receipt
prevents later repeats. Uncertain attempts older than 23 hours require provider
reconciliation because Resend's idempotency window is 24 hours.

Validation: the unit suite passed, including authorization, publication readiness,
recipient matching, duplicate prevention, failed/expired retries, legacy sent
records, HTML escaping and provider receipt handling. Astro check and the static
build passed. Customer links, addresses and receipts remain private.
