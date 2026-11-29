# Create flow refinements, November 29, 2026

Ilan requested birthday prompt changes and clarified the age boundaries: under 18
asks about school, 18–23 asks about a major, and 24+ asks about work/title. Each
has a matching example; missing ages retain a general prompt. Birthday and
milestone-birthday favorites now use the revised categories and example.

Steps 8–10 apply to all event types, as Ilan confirmed. Inspected the photo and
question-count controls at tadam.base44.app/create. The US flow now has a photo
panel with a count, add tile, image cards and editable descriptions, plus a
separate compact question-count panel. Descriptions persist in local drafts and
travel in both the JSON and plain-text order briefs. Photos remain skippable,
but the photo subtitle no longer says Optional.

Host selection now keeps the same 720px width and title/subtitle alignment as
the story questions, with 64px extra bottom padding. Create Your Own has the
short permission subtitle and opens a single-image picker directly; its photo
appears inside the tile, which can be clicked again to replace it. The separate
host upload/voice section is removed and new orders send only the custom photo.
The order backend still accepts older voice-enabled clients.

Basic is visibly muted and disabled when the choices require VIP. Its helper
identifies the exact changes needed: choose a stock host, reduce questions to
eight, or both. Increased package spacing and corrected “link works for 30/120
days,” following Ilan's clarification.

Validation: build and Astro check pass (one existing Person.astro hint), 13 unit
checks pass, and all 20 browser cases pass across desktop Chromium/Firefox and
mobile Chromium/WebKit. The upload test initially left Firefox's native chooser
open; handling both selections via the chooser fixed the test. All four upload
cases passed on rerun. Orders and payment endpoints are intercepted in tests.
Desktop and 390px mobile layouts were visually checked. Updated PR #87 preview;
production publication was not requested for this revision.

Step 8 follow-up: reduced the event-photo limit to three in the UI and order
endpoint. Existing drafts keep their extra photos visible and ask the user to
remove extras before continuing; nothing is silently deleted. Added 64px below
the controls. Replaced the typographic remove mark with a centered SVG in a 36px
circle, reduced from the first 40px iteration at Ilan's request. Removed the
eight-question recommendation and combined the timing and package guidance.
Question count now allows only 8–12, including restored drafts and server checks.
Build and 14 unit tests pass; the eight relevant browser checks pass across
desktop Chromium/Firefox and mobile Chromium/WebKit.
