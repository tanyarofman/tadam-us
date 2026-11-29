# Six homepage hosts

Expanded the “There’s a host for every party” section from three portraits to six.
Retained the original three and added a photorealistic Santa, an original animated
superhero, and a photorealistic older woman. These are fictional generated people.
The homepage showcase is the scope; creation-flow host choices are unchanged.

The existing skewed cards form a three-column, two-row grid. Shorter cards keep
the section within a desktop or phone viewport. Mobile subtitle wrapping prevents
overflow. Added descriptive alt text for the new portraits.

Generated with the built-in image_gen tool, then optimized to 600 × 900 WebP:
- public/people/host-santa.webp
- public/people/host-superhero.webp
- public/people/host-older-woman.webp

Prompt set (all: vertical 2:3, head-through-waist with headroom, purple studio
gradient, no text, logos or watermark):
- Photorealistic natural portrait of a fictional friendly Santa party trivia host,
  older man with white beard, warm smile, classic red velvet suit and hat, natural
  face texture, soft flattering studio lighting; photograph, not cartoon.
- Original superhero party trivia host with warm expressive face, short curly
  dark hair, teal/orange futuristic suit, asymmetrical rounded shoulder panels,
  short orange cape and abstract three-dot chest motif; polished 3D animated
  rendering. No recognizable existing superhero, franchise or letter logos.
- Photorealistic fictional charismatic woman around 65, silver shoulder-length
  wavy hair, natural smile lines and skin texture, lively smile, small earrings,
  emerald blazer and cream blouse, relaxed hands at waist; no plastic skin.

Validation: production build passed. Visually checked desktop Chromium
(1440 × 900) and mobile WebKit (390 × 844): six loaded images, no horizontal
overflow, section height matches viewport. Updated PR #87 preview; not merged.

## Background variety and Santa follow-up

Reviewed the existing portraits: classic uses blue, friendly uses purple, and
animated uses teal. Kept those three; changed Santa to forest green, superhero
to golden yellow, and older woman to coral. Removed Santa's clipboard at Ilan's
request, retaining the microphone and replacing the board-holding pose with a
natural open-hand gesture. Built-in image_gen edits preserve each host's identity,
costume and composition. Replaced the three WebP assets listed above (600 × 900).

Edit prompts: change only the purple backdrop to the specified studio gradient,
keeping the subject, clothing, face, pose, lighting and framing unchanged. Santa
received a second edit: remove the clipboard, restore the jacket/background,
relax the former board-holding hand, retain the microphone. No text or props added.

Build passed; checked the updated six-portrait grid in desktop Chromium and
mobile WebKit. Updated the existing PR #87 preview, without a production merge.

## Production release

Ilan approved publishing the host section. Extracted the two host-only commits
onto current main for a focused production PR. The unrelated creator changes
remain under review in PR #87. Production build passes against current main.
