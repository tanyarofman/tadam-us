# Ready email matches the payment confirmation

The owner requested that the game-ready email use the same design as the email
sent after payment, and explicitly requested sending the redesigned message again.
Both email types now use a shared layout for the logo, Almoni/Arial typography,
white card, pink accent, spacing, responsive rules, yellow numbered steps, footer
and yellow action button. The ready email adds order/package details and retains
the single private game-page button plus host/editor instructions.

Added an explicit admin resend ID and reason, with a separate durable message and
receipt. Retries of that ID send once, preserve the original receipt, and leave
game revisions and edit credits unchanged. Ordinary sends and template deployments
do not resend an existing email. Later reads of an original receipt do not replace
the latest notification metadata.

Validation: 52 unit tests passed, including explicit resend authorization,
prerequisites, duplicate prevention and receipt preservation. Payment and
complimentary confirmation HTML remained byte-for-byte identical after extracting
the shared layout. Reviewed ready/payment previews on desktop and mobile; the
ready button retains the correct private URL and no horizontal overflow appears.
Astro check passed with zero errors/warnings and the existing Person.astro hint;
the 58-page build passed. Buyer content and send receipts remain outside Git.
