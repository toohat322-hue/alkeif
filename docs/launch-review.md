# Alkeif Restaurant & Lounge | Launch review

**Decision — hold production.** The approved design remains on the development branch. This review covers the fork and the supplied screenshots. The existing public site, listings and inbox have not been modified. Use this document over historical TODOs, which describe earlier drafts.

## Current release scope

- Guests reserve tables by calling **(702) 640-9999**. General questions, private dining and events use phone or [email](mailto:alkeifrestaurantandloungevegas@gmail.com). WhatsApp remains available. These links open guest apps and do not confirm a booking.
- The 11 public pages have no submission forms. The former /reservations URL and its /en and /ar variants redirect to /location-contact with HTTP 307. No booking action appears in the restaurant schema.
- The three former POST routes return 403 before reading guest data. Form components and archived handlers in src/paused are retained for future work. **No SMTP credentials, sender setup, notification inbox variables or form proxy settings are needed.** Existing credentials are outside this change.
- Privacy Policy, Terms of Use and Accessibility Statement are ready for management review. Removing the public draft notices does not establish approval or compliance.

## Approved menu verification

All 42 item names and 84 regular prices matched the supplied list in the browser at 320, 390, 768 and 1440 pixels. All four homepage features link to current categories. The homepage special opens the hookah section. The automated route check compares Menu structured data with the approved CSV and verifies that the two extra offers belong exclusively to Mazaya.

Historical Lighthouse results before the switch to phone reservations, measured on the isolated indexable production build. The first mobile home run overlapped other tests. The preview retains noindex.

| Page | Device | Performance | SEO | Accessibility | Best practices |
|---|---|---:|---:|---:|---:|
| Home | mobile | 82 | 100 | 100 | 100 |
| Home Repeat | mobile | 100 | 100 | 100 | 100 |
| Home | desktop | 99 | 100 | 100 | 100 |
| Menu | mobile | 91 | 100 | 100 | 100 |
| Menu | desktop | 100 | 100 | 100 | 100 |

## Historical measurements before menu approval and form removal

Lighthouse 13.9.0, local Chromium, Next.js production builds. Mobile uses default simulated throttling. Desktop uses the desktop preset. All four scores are out of 100. Local runs exclude public network latency and active tracking. These are synthetic lab measurements. Field LCP, INP and CLS require real traffic. TBT measures blocking time in the lab.

| Page | Device | Performance | SEO | Accessibility | Best practices | LCP (s) | TBT (ms) | CLS |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Home before | mobile | 68 | 100 | 100 | 100 | 4.29 | 709 | 0 |
| Home before | desktop | 98 | 100 | 100 | 100 | 1.18 | 0 | 0 |
| Home | mobile | 99 | 100 | 100 | 100 | 1.21 | 98 | 0 |
| Home | desktop | 100 | 100 | 100 | 100 | 0.31 | 0 | 0 |
| Menu | mobile | 76 | 100 | 100 | 100 | 1.22 | 1215 | 0 |
| Menu | desktop | 100 | 100 | 100 | 100 | 0.31 | 0 | 0 |
| Menu repeat 2 | mobile | 100 | 100 | 100 | 100 | 1.21 | 72 | 0 |
| Menu repeat 3 | mobile | 100 | 100 | 100 | 100 | 1.21 | 41 | 0 |
| Reservations | mobile | 100 | 100 | 100 | 100 | 1.06 | 58 | 0 |
| Reservations | desktop | 100 | 100 | 100 | 100 | 0.27 | 0 | 0 |

Mobile menu performance varied from 76 to 100 (median 100). The first run included an unattributed 849 ms long task. The 90 target was not consistent. Monitor the menu on real phones. Baseline home is fork commit 091d889, not the public Owner.com benchmark. Lighthouse SEO is a technical checklist. A perfect result does not establish ranking or review quality. The review build intentionally blocks indexing. These scores use the isolated indexable build.

## What the screenshots establish

1. **Baseline.** The supplied report shows 59/100 overall, 18/40 search visibility, 25/40 guest experience and 16/20 local listings. It reports 11th place, 11 issues and four critical issues. It does not identify the four by severity. No equivalent live rescan, ranking query, search radius or scoring formula was provided.
2. **Issues.** All eleven appear in the table below. The partly obscured title example continues in image 3.
3. **Proposed title, H1 and description.** The recommendation conflicts with the approved positioning. Keep the approved homepage headline. Use the business name, Las Vegas and hookah dining in the title, and international fusion, coffee and smoothies in the description. Avoid unsupported grill, beverage or regional claims.
4. **Keyword priorities.** Late-night restaurant, lounge, private event venue and birthday intent are covered by the homepage, menu, story, events and private dining pages. Omit unverified superlatives, narrow cuisine positioning and unconfirmed flavors.
5. **Remaining keywords and places.** The home, menu and FAQ now cover hookah and shisha. No mocktail claims, “best” or artificial “near me” copy. Treat Spring Valley, Paradise, Enterprise, The Lakes, Summerlin, Henderson, Southwest Las Vegas, the Strip and Chinatown as possible search audiences. Do not imply branches or proximity there. Confirm the actual neighborhood first. Check demand by query and location before adding geographic content.
6. **Days 1–5.** Metadata, supporting headings, alt text and copy were checked on the fork. Day 4 listing edits require authorized access. Day 5 needs a staff process for genuine reviews.
7. **Days 6–7.** Phone reservations are described on /location-contact. Events and private dining have dedicated pages. Birthdays have a linked section at /private-dining#birthdays. A separate birthday page needs distinct approved material. Search Console verification is prepared, account verification and submission are pending.
8. **Objectives.** Track non-branded impressions and clicks, profile calls and directions, requests by channel, staff-confirmed reservations, attended covers and private event bookings. Compare each 28-day period with the previous 28 days. Track local rankings for fixed queries and locations. Top three is a goal. A click or request cannot establish attendance or revenue.
9. **Duplicate summary.** The same objectives and caveat appear again. The reported $163/month loss is an unverified estimate. Do not use it as a revenue forecast. Re-run the same Owner.com scan after deployment for a like-for-like comparison.

## Eleven findings compared with the development build

| # | Original finding | Current evidence and status |
|---|---|---|
| 1 | H1 lacks restaurant keywords | Partial by design. “Your New Favorite Spot in Las Vegas.” stays as approved. The adjacent copy explicitly identifies the restaurant and lounge. |
| 2 | Images missing ALT | Addressed. All rendered image elements on the 11 current pages had nonempty alt text. Decorative overlays remain hidden. |
| 3 | Generic description | Addressed. Unique descriptions including local cuisine, smoothies, coffee and booking intent. |
| 4 | Title differs from Google profile | Pending profile comparison. The homepage title begins with Alkeif Restaurant & Lounge. Verify exact spelling and spacing against signage and the claimed profile. |
| 5 | Inadequate targeting | Addressed for confirmed services. Additional geographic and cuisine claims deferred. |
| 6 | Too few website reviews | Pending permission or a licensed feed for genuine attributed reviews. No fabricated endorsements or rating markup. |
| 7 | Missing FAQ | Addressed. Twelve questions on /faq plus matching FAQPage data. Rich results are not guaranteed. |
| 8 | Four Google reviews | Historical count only. Check the claimed profile, obtain an official review link and invite all guests equally after visits. No incentives, gating or pressure for positive ratings. |
| 9 | Yelp name inconsistent | External. Verify the existing listing and correct its name from the approved record. Follow Yelp’s no-solicitation guidance. |
| 10 | Missing MapQuest | External. Search by address and phone, claim or correct an existing pin before submitting a new record. |
| 11 | YP name and phone inconsistent | External. Claim and reconcile both fields and merge duplicates where possible. |

## Manager sign-off checklist

- [ ] Confirm public name **Alkeif Restaurant & Lounge** versus **Al Keif**, LLC legal name, logo spelling, official domain https://alkeiflv.com and the Google Business Profile name.
- [ ] Confirm 3650 S Jones Blvd, Suite 11, Las Vegas, NV 89103, United States, entrance signage, latitude 36.1231, longitude -115.2242 and the exact suite pin. Check [Maps](https://maps.app.goo.gl/HFZ8TcefY5WuKbrQ6) and the embedded address on a phone.
- [ ] Verify reachability of (702) 640-9999 for calls and reservations, [WhatsApp](https://wa.me/17026409999), and alkeifrestaurantandloungevegas@gmail.com for general, events and press inquiries. Confirm that staff monitor the public phone and email. No live calls or messages were sent.
- [ ] Verify [Instagram](https://www.instagram.com/alkeiflv), [TikTok](https://www.tiktok.com/@alkeiflv) and [Facebook](https://www.facebook.com/share/1HBRTUiy1i/). Supply the permanent Facebook profile URL in place of the share link. Outbound network policy returned 403 for both Maps destinations, WhatsApp and all three social profiles. The site’s link formats and phone consistency were checked. Destination ownership and availability remain unverified.
- [ ] Confirm local opening times. Sunday, Monday, Tuesday, Wednesday, Thursday and Friday each run 6 PM to 1 AM the next day. Saturday runs 6 PM to 2 AM Sunday. Confirm kitchen cutoff, holiday exceptions and daylight-saving arrangements. No holiday overrides are configured.
- [x] Management confirmed hookah licensing and approved website promotion. No age or flavor claims have been added.
- [x] [Approved 42-item menu](menu-confirmation.csv) across 11 categories with 84 exact USD prices. The website reads from src/content/menu.ts. Keep the signed-off CSV as the independent regression reference.
- [x] Mazaya Hookah alone has daily Happy Hour from 6 to 8 PM Las Vegas time, $14.99 cash and $15.59 non-cash. Regular prices are $24.99 and $25.99 respectively.
- [ ] Verify point-of-sale matching, required pricing disclosures, tax treatment and any applicable promotional notices before launch.
- [ ] Confirm the published walk-in, dress and cancellation guidance, including 4 hours for parties of up to 6 and 48 hours for 7 or more. Check event arrangements and screening permissions.
- [ ] Approve all three legal pages before release. Confirm actual hosting logs, messaging providers, data use, retention and sharing practices, privacy request handling, applicable disclosures and any required notices for maps or analytics. Review with counsel as appropriate. Verify content rights and the accessibility contact process. No independent accessibility certification is claimed.

## Operations and optional integrations

Use delegated access to Google Business Profile, Search Console, GA4, Apple Business Connect, Yelp, MapQuest and YP. Confirm primary and secondary categories, duplicate records, official name, phone, hours, map pin and special hours. Use the canonical site, menu and contact URLs and real photos. Track profile links with consistent campaign tags. Do not publish listing changes before owner approval.

For Search Console use DNS verification or GOOGLE_SITE_VERIFICATION (HTML content token). After authorized release inspect /, /menu, /location-contact and /private-dining, submit https://alkeiflv.com/sitemap.xml and monitor indexing, enhancements, local queries and field Core Web Vitals. Run Google’s Rich Results Test and Schema Markup Validator on the public URLs. Local structural checks do not validate Google eligibility.

GA4 is optional and disabled by default. Set NEXT_PUBLIC_GA4_ID before building. The approved consent manager must set window.alkeifAnalyticsConsent to true only after opt-in, or false on withdrawal, then dispatch new Event("alkeif:consent") on window. Reapply stored consent on each page load. Test consent withdrawal and cookie handling before enabling it. Check page_view, phone_click, directions_click and whatsapp_click in DebugView. Email clicks and completed bookings are not measured by the current integration. Former form lead events are inactive.

## Deployment and rollback

1. Obtain management approval and explicit deployment authorization. Record the current live revision, domain configuration and rollback artifact. Check that the rollback target will not unexpectedly re-enable forms.
2. Build from the lockfile. Run npm ci, npm run lint, npm test, npm run test:tz, npm run build, npx tsc --noEmit, npm run test:routes and npm run test:email. The email test uses a local catcher to verify that all three endpoints reject requests and send zero messages.
3. Keep SITE_INDEXABLE unset or false on previews. Confirm noindex and access controls. Configure Vercel separately. Only for the approved public build, set SITE_INDEXABLE=true before building and run the route checks with the same setting. Verify HTTPS, DNS, the apex domain, alternate host redirects, HSTS readiness and canonical URLs.
4. After authorized release check all 11 pages, the reservation redirect, phone, email, WhatsApp and directions links, mobile navigation and legal text. Check that the apex has no noindex header or meta directive. Verify the sitemap before submitting it. Monitor HTTP errors and search visibility.
5. If critical pages, direct contact links, privacy protections or indexing fail, restore the verified previous deployment and compatible settings. Recheck the public routes, contact behavior and indexing after rollback.
