# Event prompt refinements

Applied Ilan's step 2–6 edits to bar/bat mitzvah, farewell/retirement, and
bachelor/bachelorette. Mitzvah uses Birthday's age-aware introduction, favorites
in both steps 3 and 4 as explicitly requested (separate saved answers and different
examples), the revised growing-up hint, and Birthday's current-interests prompt.
Retirement includes work context, colleagues/habits, favorites, career moments
and next plans. The work-friends hint uses the entered name, not literal “Ilan”.
Bachelor/bachelorette begins with an introduction, personalizes the relationship
question when a spouse name is supplied, asks favorites and party attendees,
and ends with proposal/wedding plans. Corrected grammar while preserving intent.

Adapted the other event types to the same concrete, conversational style: baby
shower, wedding, anniversary, family gathering, class reunion, team day and office
party. Each has relevant examples, people/favorites, memories and future plans.
Birthday and milestone birthday retain their approved age-aware prompts.
All events still have five event prompts, the shared closing notes, and the same
photo/host/order screens (ten numbered steps total).

Prompt IDs stay stable where the topic is retained. Answers to retired prompts
move once into editable closing notes, including drafts already using the new
question-count flow. Active answers from another event are not moved. Spouse
personalization is shared between the UI and submitted brief; entered names are
inserted as data rather than reinterpreted as template placeholders.

Validation: build and Astro check pass (one pre-existing Person.astro hint),
22 unit checks and all 28 creator browser checks pass on desktop Chrome/Firefox
and mobile Chrome/WebKit, including age/spouse changes and current-draft migration.
Visually checked the longer retirement prompt in mobile WebKit. Changes belong
to PR #87 preview; no production publication requested for this iteration.

## Follow-up labels

Removed the shared photo-panel subtitle “Up to 3 photos. Tell us the story behind
each one.” The counter and three-photo limit remain. Baby shower step 5 is now
“Memorable moments on the way to parenthood”; its step 8 title is “Add a few
family and pregnancy pictures”. Wedding step 5 uses “Wedding guests and how do
they know the couple?” Team day step 4 ends its hint at “First names are enough.”
Build passes; verified all changed screens and subtitle removal in mobile WebKit,
including visual inspection of the baby shower photo screen. Preview only.

Photo-message follow-up: removed “Preparing your photo...” and its conversion
status callbacks from all photo uploads. HEIC conversion and error messages
still work as before. Production build and diff checks pass. Preview only.

## Approved production release

Ilan explicitly approved merging PR #87 and publishing the complete creator.
Merged current main into the branch first, preserving the previously published
host, Pinterest and blog changes. The only merge conflict was the host history
record; kept main's additional production-release note. Release verification
includes the production build, Astro check, unit checks, sharing-image checks,
and the creator/payment-hold browser checks with orders and payments intercepted.
