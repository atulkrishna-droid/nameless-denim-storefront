# Feature checklist

Status: `[x]` implemented and verified to the stated level; `[~]` partially complete or awaiting owner/provider/browser verification; `[ ]` not implemented. Updated 2026-12-10. Public approved catalogue remains empty until owner-approved product records are supplied.

## Pages and routes

- [~] Home `/` — preserved and unchanged by Phase 3
- [x] Shop all `/shop/` — data-driven catalogue with an honest empty state
- [x] Denim Jeans `/denim-jeans/`
- [x] Premium Denim `/premium-denim/`
- [x] Plus Size Denim `/plus-size-denim/`
- [~] Product detail `/products/:slug/` and `/p/:slug/` — reusable detail page; unknown/unapproved products show unavailable state
- [~] Search results `/search/?q=…` — data-driven; no published products currently
- [~] About `/about/` — researched brand story with image and owner confirmation placeholders
- [~] Contact `/contact/` — provisional published business details and local validation; message delivery unavailable
- [~] Help `/help/` — searchable FAQ categories; unresolved policy answers explicitly pending
- [~] Journal `/journal/` and `/journal/:slug/` — researched titles/dates only; original copy and images pending
- [~] Store Locations `/stores/` — separate head-office and one retail-outlet cards; details provisional and hours unavailable
- [~] Tracking `/track-order/` — order ID/email validation; tracking service not connected
- [~] Policy pages — separate owner-review states for shipping, returns/refunds, exchange, cancellation, terms and privacy; final legal wording unavailable
- [~] Account `/account/`, login, registration, recovery and profile use backend auth/profile/address APIs; email delivery is unconfigured and browser/database verification is pending
- [~] Wishlist `/wishlist/` uses guest local storage and authenticated API mode; empty approved catalogue, DB runtime verification and guest-to-account merge limit verification
- [~] Cart `/cart/` uses locally persisted, catalogue-revalidated guest variants; persistent account cart API exists but storefront sync awaits owner-approved purchasable products
- [~] Checkout `/checkout/` validates contact and delivery details in-page; payment/order provider is unavailable
- [x] 404 and route loading/error foundations

## Shared shell and navigation

- [x] Responsive header with supplied original logo, core shop links, search, wishlist and cart links
- [x] Mobile navigation controls with accessible labels and expanded state
- [x] Search submits terms to the search route
- [~] Wishlist count reflects guest local state or authenticated API state; account values load from server, guest merge is not implemented
- [x] Cart count is derived from locally persisted guest cart quantities
- [~] Account link opens backend-connected account flows; email verification delivery remains provider-blocked
- [x] Footer shop, company, service, policies and official Instagram links map to configured routes

## Homepage

- [x] Approved split campaign hero, headline and collection links preserved
- [x] Exactly three primary collection cards link to their correct routes
- [~] Shop by fit, featured products and new arrivals show clear unavailable states until approved catalogue data exists
- [x] Brand history teaser uses researched facts
- [~] Campaign media, journal, service claims and newsletter remain marked placeholders/provider-dependent
- [ ] Verified customer reviews (intentionally absent)

## Catalogue and product data

- [x] Typed product model includes ID, name, slug, approval, collection, fit, current/original prices, description, colour, wash, images/alt/permission, size/SKU/stock variants, fabric/composition, care, size guide and arrival date
- [x] Verification status is tracked separately for catalogue fields, including colour vs wash and fabric vs composition
- [x] Published product data is separate from components in `src/data/products.ts`; it is empty until owner-approved records are supplied
- [x] Service layer filters to approved products with verified collection and current price
- [x] Search uses product names and only verified descriptive attributes
- [x] Responsive product grid: four columns on wide desktop; two columns on mobile
- [x] Product count derives from the filtered data
- [x] Filters support verified in-stock size, price, fit, colour and stock availability
- [x] Filter values are data-derived; unsupported/unverified options are not fabricated
- [x] Active filter chips and Clear all
- [x] Accessible native filter dialog with Apply filters action
- [x] Sorting: featured, price ascending/descending, name; newest appears only with verified arrival dates
- [x] Product cards with verified price, image permission/error fallback, name, available sizes, wishlist and quick view
- [x] Quick view and product detail navigation foundations
- [x] Product gallery supports approved images, fallback state, touch swipe and keyboard-operable image buttons
- [x] Size selector only enables verified in-stock variants; unknown/out-of-stock sizes are disabled
- [x] Size guide dialog displays approved measurements only; otherwise explains chart is unavailable
- [x] Quantity control, stock status, verified-only attributes and related products
- [~] Add to bag is disabled unless a product has verified purchase fields; no approved records currently exist
- [ ] Product structured data (waits for approved product records)

## Shopping and accounts

- [x] Typed cart line/service model validates published product, verified current price, in-stock verified variant and quantity
- [x] Cart persists locally, revalidates stored lines against the approved catalogue and drops invalid/unavailable entries
- [x] Different size variants create distinct cart lines; duplicate same-variant additions increment quantity
- [x] Cart drawer supports Escape/native dialog close, focus return, quantity adjustment, removal, subtotal and checkout navigation
- [x] Cart page supports quantity changes, item removal, size edits among verified in-stock sizes, subtotal, clear action and empty state
- [~] Shipping estimate stays awaiting configuration; no shipping fee, final payable total or delivery promise is fabricated
- [x] Wishlist supports unique add/remove, guest local persistence and approved-catalogue unavailable state
- [x] Quick view uses the shared product gallery/model, verified size selection, add-to-cart validation and full product link
- [x] Checkout preparation form validates required contact/address details and shows inline error/status feedback without submitting data
- [~] Checkout payment-provider-unavailable notice; no payment details, order creation or success state are collected or simulated
- [~] Backend customer/auth/address/wishlist/cart/order-history APIs exist; account and wishlist UI use them, while cart sync awaits approved purchasable catalogue data; checkout/payment remain disabled
- [ ] Contact form delivery and newsletter provider

## Brand and customer information

- [~] About page presents the researched 2018 Torino origin, 2022 evolution, Black Denim Project and operating company; owner reconfirmation/assets pending
- [~] Contact form validates name, email, phone, subject and message; explicitly reports that no message was sent because delivery is unconfigured
- [~] Contact details distinguish provisional head office from retail outlet; owner reconfirmation pending
- [x] FAQ search and native keyboard-accessible disclosures cover eight requested support categories
- [~] Journal index/detail, publication dates and related article links use verified title/date references; no full article copy, authors or imagery invented
- [~] Locations page separates head office from the researched Coimbatore retail outlet, links map directions, and does not invent opening hours or other branches
- [~] Order tracking validates order ID and billing email and clearly reports that no tracking request or status lookup occurred
- [~] Six policy routes render separate owner-review notices; no incomplete legal clauses are presented as finalized policy
- [ ] Contact submission provider, actual order tracking, approved full journal copy/assets, final policy/legal wording, confirmed business details and store hours

## Motion and visual system

- [x] Existing NAMeless grey/white design tokens and approved homepage remain intact
- [x] Product cards and dialogs have restrained interaction transitions
- [~] Real product image transitions await approved photography
- [x] Reduced-motion CSS remains active

## Responsive and accessibility

- [x] Mobile product grid has two columns; wide desktop has four columns
- [x] Mobile filter sheet uses native modal dialog behavior, Escape close and focus management
- [x] Gallery controls have labels and touch swipe support
- [~] Responsive CSS authored; required viewport matrix and overflow remain unverified in browser
- [~] Keyboard navigation is provided by semantic links, buttons, inputs, radio states and native dialogs; full browser accessibility audit pending

## Technical, SEO and performance

- [x] React/TypeScript, React Router, existing Tailwind, Framer Motion and Lucide stack reused; no dependencies added
- [x] Product data/service/UI remain separate and can be moved behind an API later
- [x] No product fixtures were added to published data
- [~] Backend/PostgreSQL foundations are implemented; checkout/order creation, payment, shipping, inventory feed and provider integrations remain blocked

## Verification

- [x] `npm run typecheck` — passed 2026-12-10 after Phase 6 frontend integration work
- [x] `npm run build` — passed 2026-12-10 after Phase 6 frontend integration work
- [x] `npm run test:business` — 21 assertions passed for route mapping, article dates/unknown slugs, policy placeholders, business data and contact/tracking validation
- [x] 12 isolated service assertions passed: publication gating, empty catalogue, verified search fields, size availability, combined filters, sort and related-product selection
- [x] `npm run test:commerce` — 19 isolated assertions passed for cart additions, distinct variants, size changes, duplicate handling, quantity changes, removal, subtotal, invalid stored data, unavailable product/variant rejection and wishlist add/remove/deduplication
- [x] Local HTTP route smoke checks returned 200 for Shop, three collections, Search, and both product route patterns
- [x] Phase 5 local HTTP fallback checks returned 200 for About, Contact, Help, Journal, known/unknown article routes, Stores, Tracking, all six policy routes and an unknown policy route
- [ ] Browser interaction/back-forward checks — not performed; browser unavailable
- [ ] Cart drawer keyboard/focus behavior, checkout form interactions and browser persistence — not visually/browser tested; browser executable unavailable
- [ ] Contact/tracking forms, FAQ interaction, policy states, browser history/back-forward and rendered content — not browser tested; browser executable unavailable
- [ ] Responsive viewport matrix (320–1920 px), rendered overflow and browser console checks — not performed
- [ ] Owner review of live products, prices, SKUs, sizes, inventory, photos/rights, size charts, composition, care and policy content

## Typography and Shop by Fit refinement — 2026-12-10

- [x] Shared type scale refined across homepage, navigation, catalogue, product detail, forms, cart/checkout preparation, customer-information pages and footer; retained existing brand font stacks and display hierarchy
- [x] Body, product descriptions, product titles/prices, filters, navigation and form controls enlarged for reading; input text is 16px and normal body copy is 16px
- [x] Secondary text contrast darkened on light surfaces and footer copy raised for readability
- [x] Shop by Fit uses catalogue-derived options and counts, distinct approved gallery imagery where possible, responsive editorial cards and a neutral visual fallback
- [x] Shop by Fit links apply the existing `/shop/?fit=...` filter; active fit remains visible and can be cleared
- [x] `npm run typecheck`, `npm run build`, navigation/video/catalogue/migration/commerce/business assertions, `npm run db:validate`, and `npm audit --offline` passed on 2026-12-10
- [~] Typography rendering and overflow at 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1366, 1440 and 1920px remain unverified because browser startup is unavailable; no screenshots or physical-device test were claimed. See `TYPOGRAPHY_RESPONSIVE_TEST.md`.

## Shopping bag and owner handover — 2026-12-10

- [x] Stable product/variant line identity; repeated same-variant adds increment, and different sizes remain separate
- [x] Real and presentation bag persistence use distinct storage keys and are shown with separate bag groups and subtotals
- [x] Integer-paise line/subtotal arithmetic, local quantity cap aligned with existing API maximum (100), safe malformed-storage recovery, quantity controls, line totals and duplicate-click suppression
- [x] Presentation items remain excluded from verified-item checkout summary; backend price/stock/publishability checks remain authoritative
- [x] `npm run test:commerce` — 51 commerce/backend purchase-gate assertions passed, including duplicate-add suppression; typecheck/build and navigation, video, catalogue, migration, business, DB schema and offline audit passed
- [~] Server HTTP tests remain blocked before cases by loopback `EPERM`; DB integration tests require `DATABASE_URL_TEST`; browser/Android bag interactions remain unverified
- [~] GitHub upload blocked: CLI token configured for `atulkrishna-droid` is invalid; remote privacy/existence could not be checked. No commit or push. See `GITHUB_HANDOVER.md`.

## Resume verification — 2026-12-10

- [x] `npm run typecheck` and `npm run build` passed after current account integration changes
- [x] `npm run test:migration` — 34 products, 3 category membership counts, 188 variants, 198 product-image associations and all checked asset metadata passed
- [x] Importer dry-run passed with 34 products, 188 variants, 198 images, 50 collection memberships and 136 related records; imported states remain pending/draft/unknown
- [x] `npm run test:commerce` — 19 assertions passed; `npm run test:business` — 21 assertions passed
- [x] `npm run db:validate` passed; `npm audit --offline --audit-level=low` found 0 vulnerabilities in local audit data
- [~] Server HTTP tests blocked before assertions because sandbox loopback listen returns `EPERM`; database integration/live import not run because DB URL and service are absent
- [~] Online audit blocked by registry DNS; browser/viewport checks not performed
- [~] Android LAN setup prepared; real phone testing pending because ADB could not start in this environment. See `docs/MOBILE_DEVICE_TESTING.md`.
- [~] Vite/API dev binds, same-origin proxy, configurable development origin allowlist and request timeout implemented; production origin isolation assertions passed. Device connection/screenshots pending.
- [~] Product/content, mobile-experience and customer-experience audit documents created; factual approvals and browser/device verification remain pending.

## Backend and persistent data — Phase 6 (2026-12-10)

- [x] Separate TypeScript Express 5 API with versioned `/api/v1` routes and Vite development proxy
- [x] Prisma 7 PostgreSQL schema and forward-only migrations for customers, sessions, reset/verification tokens, addresses, verified products/variants/images, carts, wishlist, orders, order items and payment foundation
- [x] Database constraints/indexes include unique normalized customer email, address ownership/default constraint, cart owner XOR, nonnegative money/stock, and product-variant composite ownership
- [x] Database URL guards; production migration requires explicit deployment opt-in; database integration runner refuses non-local/non-`_test` targets
- [x] Environment parsing and `.env.example`; `.env` ignored; local dev/test Compose services bound to loopback and use separate database ports
- [x] Centralized validation, safe error envelope, request IDs, non-sensitive request logging, Helmet, exact-origin credentialed CORS (HTTPS-only in production), same-origin mutation guard and rate limits
- [x] Argon2id password hashing; opaque random session cookie is HTTP-only, SameSite=Lax, Secure in production; only token hashes stored; logout/reset revoke sessions
- [x] Registration/login/logout/current-session foundation; login requires email verification and password recovery avoids account enumeration
- [~] Email verification/password-reset token validation exists; issuance/delivery is blocked until an email provider and lifecycle are approved
- [x] Authenticated customer profile/address APIs enforce customer ownership
- [x] Product APIs expose only approved/published catalogue information and permitted images; purchasability checks server-side verified price, collection, SKU, variant, stock and image permission
- [x] Authenticated persistent cart API calculates totals from database prices, validates stock and variants, and distinguishes sizes; no client price accepted
- [x] Authenticated persistent wishlist API uses unique product/customer records
- [x] Order history read foundation; order creation is explicitly disabled and no order/payment rows are fabricated
- [~] Typed API service boundary; account and wishlist use authenticated APIs, guest cart/wishlist remain local, account cart sync awaits verified purchasable records
- [x] Published catalogue remains empty; no fictional products or development fixtures are published
- [~] Payment, shipping, tracking, transactional email, newsletter and production database integrations remain owner/provider blocked
- [~] In-process rate limiter is suitable for a single API process only; shared store/edge throttling required before multi-instance deployment
- [x] `docs/BACKEND_SETUP.md` documents safe local setup, environment variables, migrations, tests and provider boundaries

## Phase 6 verification

- [x] `npm run db:validate` — Prisma schema valid
- [~] Historical report records migrations/imports and database test success; current database state could not be checked because no DB URL/service is configured
- [~] `npm run test:database` — not run; `DATABASE_URL_TEST` missing
- [~] `npm run test:server` — not run to assertions; loopback listener is blocked by sandbox `EPERM`
- [x] `npm run test:commerce` — 19 assertions passed
- [x] `npm run test:business` — 21 assertions passed
- [x] `npm run typecheck` — frontend and backend TypeScript checks passed
- [x] `npm run build` — Vite production build and server TypeScript build passed
- [~] `npm audit --offline --audit-level=low` — zero vulnerabilities in local audit data; online registry audit blocked by DNS
- [~] Browser/UI interaction and responsive viewport checks not performed; browser automation/browser executable unavailable in this task
- [ ] Production database/provider configuration, approved products and owner approval of deployment/security operations
