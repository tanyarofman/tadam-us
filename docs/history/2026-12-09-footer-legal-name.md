# 2026-12-09: Legal name removed from the footer

## What Tanya asked

Tanya saw a post about Paddle asking sellers to show their personal name on the site, and asked whether she had to, and where her name appears.

## What we found

- "Tanya Rofman" appeared in five places: the footer of every page, `/terms` sections 1 and 13, and `/privacy` sections 1 and 12. Screenshots (name highlighted, footer as it was before this change): `docs/paddle/screenshots/legal-name/`.
- Paddle's help pages could not be opened from the cloud session (host not allowed). From web search summaries of Paddle's approved-domains FAQ and seller handbook: the terms must show the company name or the sole proprietor's brand, with the legal name preferred for sole proprietors. No Paddle requirement for the name in the footer was found. A Paddle developer skill file says the exact name goes in the Terms and Privacy Notice.

## Decision (Tanya)

- Keep the legal name on `/terms` and `/privacy`.
- Remove it from the footer. The footer line is now "© <year> Tadam! Payments processed by Paddle.com."

## Changed

- `src/components/Footer.astro`, `src/content/copy.en.ts` (`footer.copyrightName`).
- `CLAUDE.md` (Paddle rule), `docs/paddle/paddle-checklist.md` row 6, `docs/paddle/site-copy.md`.

## Open

- Not confirmed with Paddle support. If Paddle ever re-reviews the domain and asks for the name in the footer, put `legalPage.legalName` back in the footer line.
