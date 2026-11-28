# Create flow revision, November 28, 2026

Ilan requested a shorter event-specific creator. The flow starts at event selection,
with a disabled-until-used Reset control and confirmation before clearing the draft.
The ten numbered screens after selection are event details, five tailored prompts,
anything else, photos/question count, host and order review. Story answers are
optional and no material threshold blocks checkout.

Event labels, secondary fields, examples and generated titles follow the brief.
Birthday ages use ordinal endings, including 11th/12th/13th. The bachelor title
uses grammatical “Alex Is Getting Married” instead of the supplied “Alex's is”.
The age-13 mitzvah title is “X's Bar Mitzvah Party Quiz!” following Ilan's correction. Baby shower
has its own pregnancy/parenthood prompts. Other events reuse relevant existing
questions in the new shorter sequence. Historical question IDs remain stable.

The reference at tadam.base44.app/create was inspected for photo count controls
and host tiles. The creator offers up to five event photos, 1–12 game questions
(default 8), five ready-made hosts and Create Your Own. A custom host accepts a
photo and optional MP3/MP4/WAV voice sample (2 MB maximum). Files are saved locally
in IndexedDB as bytes for reliable Safari reloads. Reset removes saved media.
Images are compressed before sending; the combined request is capped at 4 MB.

Nine or more questions or an uploaded custom host requires VIP. Basic remains
selected for up to eight questions with a ready-made host and can be upgraded.
The order endpoint independently enforces the package requirement, validates
media types from file headers and stores custom media with the order. Paid-order
emails include supported voice/video attachments alongside the photos. The
facts-confirmation checkbox and old recap/kicker are removed.

Validation includes event titles and prompt completeness, server rejection of
invalid counts, mismatched packages and invalid host files; browser tests cover
all event choices, ordinals, skip-through checkout, reset cancellation/confirmation,
Basic upgrade, VIP locking, five-photo limits, persisted custom media and the
multipart order payload. Browser orders and Paddle are intercepted in tests;
no real order or payment is submitted.

Production build and Astro check pass (one existing Person.astro hint).
All 12 unit checks and 13 browser checks pass: the full flow across desktop
Chrome/Firefox and mobile Chrome/WebKit, plus saved-draft migration in Chrome.
Older answers from removed questions are retained in the editable final notes.

Follow-up spacing review: moved the step counter into the header opposite the
logo, retained the save status beneath it, increased top padding to 24px and
reduced the progress-area gaps. Grouped the first field's heading and input with
a 12px gap so the adjacent optional-field label cannot push the input away from
its title. The first step now starts closer to the progress bar. Build passes;
desktop and 390px mobile layouts visually checked. Updated the same PR #87 preview.

Follow-up: moved the existing automatic-save status from the header to the
horizontal center of the footer. Compact mobile button sizing keeps Back, Skip,
the save message and Continue separate even at 320px. Renamed the preview caption
to “Your Game's Name”, increased it to 1.3rem bold, and shortened the edit button
to “Edit”. Build passes; first and story steps visually checked at 320px.

Follow-up: matched every numbered step's title to the first event-details heading.
Story, photo, host and order headings now use the same responsive font size and
line height, with shared top padding instead of per-screen vertical centering.
Removed the order heading's negative top margin. Production build passes;
desktop and 390px mobile browser measurements confirm matching title positions
and font sizes across the first, story, photo, host and review layouts.
