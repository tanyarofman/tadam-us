# Further edits before game production

The owner requested that buyers can reopen and edit their game before the last
request is produced. Each confirmed submission counts as another edit. The
editor now starts from the latest submitted script and allows further editing;
local drafts are versioned against that script instead of only the published
game revision.

Unconfirmed quotes are stored separately from the submitted request. Canceling
a quote preserves the submitted request; confirming or paying archives and
supersedes it atomically with the credit/slot update. Duplicate submissions and
payment callbacks remain idempotent. Older unpaid records are normalized on
read. Publication can complete while a later quote is open, and a stale request
cannot replace a newer submission. Team notification text identifies the request
being superseded.

The owner also requested full production of an existing editor-only English
draft. Verified first publication now clears its draft-only state, starts the
plan expiration and retains its existing private owner link and edit count.
Customer content, source images, production receipts and links remain private.

Validation: 44 unit tests passed, Astro check reported zero errors/warnings
(one existing Person.astro hint), and the 58-page build passed. All 24 editor
browser tests passed in Chromium and Firefox desktop plus Chromium and WebKit
mobile, including repeat submissions, refresh, local draft recovery, canceling
a later quote and the next paid edit. No live customer edit was submitted by
these tests and no buyer email was sent.
