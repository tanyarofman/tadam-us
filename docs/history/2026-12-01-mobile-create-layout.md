# Mobile creation layout and recording feedback

## Changes

- On mobile (up to 699px), hide the event-selection footer when no draft exists. Keep Reset available after entering data, including the existing confirmation dialog.
- Add an accessible top-right close link on mobile event selection that returns to the homepage.
- Reduce mobile spacing below the progress bar, single-line input heights, Continue height and footer padding. Reduce the game-name preview title size.
- Use “Saved” in the footer.
- Put a dark, readable “Recording…” status and timer in the same row as Stop. Recognition text goes directly into the existing textarea, with no “What we heard” label or separate transcript box. Keep the input and tools row the same height while recording.
- Preserve interim and final speech text through autosave; replace interim text with its final result without duplicating it.

## Validation

- Production build passed. Astro check: zero errors/warnings; one existing Person.astro hint.
- All 28 existing create-flow browser cases passed across desktop Chromium/Firefox and mobile WebKit/Chromium, including the updated empty-state footer and reset checks.
- Four new speech/layout cases passed across the same browsers after correcting test-only hidden-text and animation timing assertions. Speech recognition is mocked: tested transcript display, fixed geometry, stop state and reload persistence, not real microphone permissions or recognition quality.
- Inspected mobile event selection, name entry and recording screenshots.
- Prepared for a pull request and Netlify preview; production publication was not requested in this turn.
