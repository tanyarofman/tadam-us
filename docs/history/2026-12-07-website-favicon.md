# Website favicon replacement

User supplied Desktop/download.svg and explicitly requested publication. Copy the SVG unchanged as public/favicon.svg. Generate matching transparent PNGs (48, 96, 192, 512 and 180px Apple touch icon) and a 16/32/48px ICO so every existing fallback uses the same yellow exclamation mark. Version favicon, manifest and touch-icon references with v=20261207 in the shared website and game-page layouts to refresh cached browser icons.

Verified exact SVG bytes, fallback image dimensions/transparency, rendered appearance and favicon links in built pages. Production build passed (59 pages). No changes to website copy or gameplay. Publish through a PR merge and verify the production files after Netlify completes.
