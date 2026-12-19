# 2026-12-19: section links without the intro, and Create links that start clean

Both reported by Tanya from the live site.

## Pricing link showed the top of the homepage first

- Pricing, FAQ, Live Demos, Our Hosts, How it Works and Testimonials are homepage sections. Opened from another page, the homepage played its whole intro and showed the hero for over a second before jumping.
- Now the loading screen stays up until the page is at the section, then fades (`src/scripts/hero.ts`, `section-navigation.ts`). The plain homepage keeps its intro.
- A scan of 116 other live addresses found no page that swaps content while loading.

## Create links reopened an old draft

- `/create` restored the browser's saved draft at its last step, whichever link was clicked, and an old draft also overrode a blog link's `?event=`.
- Tanya's decision: the creator always starts clean from every link. A refresh, the back button or an address with a step (`#s3-0`) still reopens the draft.
- A draft with stories or uploads is set aside (`tadam-create-saved-v1`, uploads under `media-saved`), and step 1 shows "Continue your saved game". A draft with only a name or an event is dropped.

## Tests

- New: `tests/browser/create-clean-start.spec.ts` and the section-link tests in `homepage.spec.ts`.
- `complimentary-hold.spec.ts` was outdated since the 8-question gate (PR 130); its draft now has stories.
- Open: the iPhone (WebKit) test "direct demo links keep the page locked" fails on keyboard focus, also without these changes.
