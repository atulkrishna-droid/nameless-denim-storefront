# Final functionality audit

## Final video/performance audit update — 2026-12-10

- Corrected the lower One Idea. Every Fit player to attempt audible autoplay near the viewport. Browser rejection exposes the visible “Play with sound” button. Reduced-motion and Save-Data skip autoplay. Explicit pause persists for the tab session; there is no mute control.
- Video/poster/container use a responsive 9:16 frame. `ffprobe` confirms H.264 and AAC stereo streams with identical 30.125-second duration; extracted AAC packet hashes match; FFmpeg decoded both streams without errors. Actual browser audibility remains unverified.
- Split Framer Motion and React into separate Vite vendor chunks. Latest build has no chunks over 500 kB: app entry 197.08 kB, React 221.86 kB, motion 126.76 kB.
- Pass: navigation 9, catalogue 11, migration, commerce 26, business 21 assertions; DB schema validation; typecheck; build; offline npm audit (0 locally reported).
- Server tests fail before subtests because loopback binding returns `EPERM`. Database tests did not run because `DATABASE_URL_TEST` is unset. Browser, required viewport, desktop and Android testing remain unverified.

Updated 2026-12-10.

## Changes resumed and completed

- Diagnosed the stuck drawer: the previous close effect responded to its own open-state change. `shouldCloseDrawerForRouteChange()` and the Header integration now close only after an actual route change while open. Drawer retains backdrop/close/Escape/focus/scroll-lock behavior.
- Kept the approved product API first. Development merges import-preview data with local presentation fallback for gaps; production uses approved API products only.
- Added source-listed size selection for quick view/detail into a separate presentation cart and checkout preview. Real cart code and server purchase gates remain unchanged.
- Kept guest/auth wishlist modes separate from presentation wishlist storage.
- Corrected fit discovery URLs to apply the fit filter.
- Corrected image placement: WhatsApp close-up only appears in Fit, Fabric, Finish; `download.jpeg` is only behind the centered logo; three distinct male collection photos are used; construction image remains editorial.
- Campaign video remains below the hero in One Idea. Every Fit, starts only after user action, and has a single play/pause/retry control without mute toggle.
- Product photo reuse is owner-authorized for the project. Product fields/current prices, SKUs, live stock and publication remain unverified.

## Checks run

- PASS `npm run test:navigation` — 9 assertions.
- PASS `npm run test:catalogue` — 11 assertions covering source dataset, category/fit search, sizes, sort, and not treating historical stock as current.
- PASS `npm run test:migration` — 34 products, 188 variants, 198 image associations plus local asset integrity.
- PASS `npm run test:commerce` — 26 assertions, including separation and persistence of presentation cart and real-cart rejection.
- PASS `npm run test:business` — 21 assertions.
- PASS `npm run db:validate`, `npm run typecheck`, `npm run build`.
- PASS `npm audit --offline --audit-level=low` — 0 vulnerabilities in local audit data; online registry audit was not repeated due network limits.
- `npm run test:server` — fails before test cases because sandbox denies loopback listener bind (`EPERM`).
- `npm run test:database` — blocked: `DATABASE_URL_TEST` unset. `DATABASE_URL` is configured in `.env` for local `127.0.0.1:54329/nameless_dev`, but service availability/migration rows were not verified. No database writes/import occurred.

## Browser/device and release status

- Browser automation/screenshots and required desktop/mobile viewport testing: not verified. Vite bind failed with `EPERM`; Chrome executable unavailable.
- Android Chrome: not tested on a physical device. Follow `docs/MOBILE_DEVICE_TESTING.md`.
- Build warning: Vite main JS chunk is about 546.5 kB minified, above the 500 kB advisory threshold.
- Payment/order creation remain disabled. Production readiness: no; live data, inventory, transaction prices, external providers, browser QA and device QA remain outstanding.

## Shopping bag repair update — 2026-12-10

- Real and presentation bag modes retain separate local storage and now render in explicitly separate groups with separate totals. Presentation items cannot be included in verified-item checkout totals.
- Cart line identity remains product ID plus stable variant/SKU-or-size identity; the selected size is displayed. Same variant increments, another size gets its own line. Rapid duplicate add calls are suppressed for a short cooldown.
- Frontend totals accumulate integer paise and render up to two fractional INR digits where applicable. Quantity validation is aligned with the existing API max of 100. Server product and variant readiness also rejects non-finite prices and non-integer stock values.
- `npm run test:commerce` now passes 51 commerce and backend purchase-gate assertions. `npm run typecheck` and `npm run build` pass.
- Actual browser behavior remains unverified. Server HTTP and DB integration blockers above remain.
