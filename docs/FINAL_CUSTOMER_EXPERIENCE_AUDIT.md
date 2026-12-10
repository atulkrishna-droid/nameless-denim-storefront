# Final customer experience audit

## Final video and performance pass — 2026-12-10

The campaign component attempts audible autoplay near view, reports browser rejection and provides Play with sound. A tab-session pause prevents forced restart. 9:16 panel matches video/poster. Audio packet stream matches original and FFmpeg decoding succeeds. Browser speaker audibility is unverified. Vite build now splits React and motion chunks; largest output is 221.86 kB. No screen rendering, viewport, touch or Android pass was performed.

Date: 2026-12-10. **Status: source implementation reviewed; not independently verified in a rendered browser or on a physical device. Not production-ready.**

## Desktop experience

The source uses the approved white/light-grey, charcoal/black and original red logo direction, editorial homepage, shared navigation/footer, catalogue/detail layouts, business content and restrained Framer Motion transitions. Header/footer reference the same original logo asset. Desktop rendering, hover states and screenshots were not inspected in a browser.

## Mobile experience

Responsive CSS, touch gallery gestures, native filter dialogs, mobile navigation controls, semantic forms and reduced-motion support exist in source. The viewport matrix and physical Android behavior remain untested. See `docs/MOBILE_EXPERIENCE_AUDIT.md` and `docs/MOBILE_DEVICE_TESTING.md`.

LAN setup is prepared with Vite on `0.0.0.0:5173`, development API on `0.0.0.0:4000`, relative `/api/v1` requests and a Vite proxy. Production origin checks and previous server binding behavior are unchanged. No phone connected in this run.

## Catalogue and product detail

The source migration reconciles 34 real public records, 188 variants and 198 local product image files. The published catalogue is empty. Importer preview data is pending-owner-review and purchase remains disabled unless all approval/price/photo/SKU/inventory checks pass. Product details cannot be fully verified against current source/database data during this run.

## Cart and checkout

Guest cart uses local storage with catalogue revalidation. Account cart synchronization is not available until approved purchasable products exist. Checkout preparation validates user-entered information in-session but sends no data and creates no order. Payment and fulfilment integrations remain disabled.

## Account and wishlist

Account UI uses backend auth/profile/address APIs; registration and password recovery report that email delivery is not configured. Wishlist can use authenticated backend API mode and local guest mode. No guest merge is claimed. Live server behavior could not be exercised because database config is absent.

## Accessibility

Source includes skip link, semantic controls, labelled icons/forms, visible focus styles, reduced-motion handling and native dialogs. No browser keyboard, screen-reader, contrast or WCAG audit was performed. Accessibility remains partially complete pending actual review.

## Performance and network

Route-level code splitting and lazy-loaded content pages exist. Vite same-origin API proxy is prepared for LAN device testing, API calls have a 12-second timeout, and images are local. Responsive image variants, throttled network, mobile payload, layout shift, device performance and request caching were not measured.

## Outstanding issues

- No real Android phone or browser validation; no screenshots.
- No current database connection, migration history query, live import rerun or DB integration run.
- Server HTTP test suite could not execute because sandbox loopback bind returns `EPERM`.
- Product price/content/category facts and image rights require owner confirmation; current prices/inventory are not transaction-approved.
- Email, payment, shipping, tracking, newsletter and production database/hosting configuration remain unavailable.
- No online npm audit due DNS failure; offline local audit found zero reported vulnerabilities.

## Readiness

Implemented: frontend/backend foundations, source migration assets, account UI/API boundary, guest cart, guest/auth wishlist, checkout preparation. Tested: listed build/type/schema/business/commerce/migration checks only. Browser verified: no screens. Real-device verified: none. Awaiting owner approval: catalogue data, image rights and business/legal content. Awaiting providers: email/payment/shipping/tracking/newsletter/hosting. Production ready: **No**.
