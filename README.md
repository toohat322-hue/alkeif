# Alkeif Restaurant & Lounge — Las Vegas

English-language restaurant site built with Next.js 16, React 19, TypeScript and Tailwind CSS 4. Tested on Node.js 24.

## Local development

Run `npm ci` followed by `npm run dev`. The homepage is at http://localhost:3000/. Public URLs are unprefixed. The redirects in `next.config.ts` process legacy English and Arabic links before clean URLs are rewritten into the English route tree.

## Verification

- `npm run lint`, `npm test` and `npm run test:tz` check code quality, service hours and archived reservation logic across time zones.
- `npm run build` creates the production build. Run `npx tsc --noEmit` for an independent type check.
- After building, run `npm run test:routes` to check the sitemap, metadata, internal links, redirects and icons against a temporary loopback server on port 3218.
- After building, run `npm run test:email` to check that the three former endpoints return 403 and send no email. The local test catcher and temporary server use ports 2525 and 3101.

## Business information

- Keep contact details, address, maps and Las Vegas service periods in `src/content/site.ts`. A closing time earlier than the opening time means the following morning. Opening status and structured data share this model.
- Update dishes and prices in `src/content/menu.ts`. The homepage and menu schema read the same records. Keep unpublished content in drafts.
- Use authentic images from `public/media`. Gallery entries pair `src/content/gallery.ts` with slots in `src/content/media.ts`. The homepage links to the restaurant gallery. The skyline videos in public/videos load on request. Inter and Fraunces are self-hosted with their licenses in `src/fonts`.
- Management approved hookah and daily Mazaya-only Happy Hour. Update the special in the central menu alongside regular cash and non-cash prices.
- Table reservations are by phone. Guests can call or email about events and general inquiries. /reservations redirects to /location-contact. The public site has no submission forms and needs no SMTP or notification credentials. Form handlers are archived in `src/paused`.

## Search visibility

Canonical links and structured data point to https://alkeiflv.com. For Search Console URL-prefix verification, set GOOGLE_SITE_VERIFICATION to the HTML tag content token before building, if needed. After an approved deployment, verify ownership and submit https://alkeiflv.com/sitemap.xml. No verification token is needed for DNS-verified properties.

## Release safeguards

See [launch review and rollback plan](docs/launch-review.md), [page inventory](docs/page-audit.md) and [menu sign-off](docs/menu-confirmation.csv). Preview builds default to noindex. Set SITE_INDEXABLE=true only for an approved production build or isolated loopback audit. Use the same setting for the route tests. Never point a publicly shared preview at production email credentials.
