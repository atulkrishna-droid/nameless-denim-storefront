# Mobile functionality audit

Updated 2026-12-10.

## Implementation reviewed

- Header uses centered three-column grid with left menu and right search/wishlist/cart controls. The menu opens in a portal drawer with backdrop, close button, Escape handling, focus cycling/return, and body/document scroll lock.
- Root cause of the previous stuck menu was a route-close effect reacting to the `menuOpen` state transition itself. `shouldCloseDrawerForRouteChange()` now closes only if the path changed while open; `npm run test:navigation` passes four assertions.
- Collection cards stack on mobile. Product cards remain two-column below 760 px. Product gallery uses pointer deltas with a 52 px threshold and requires horizontal movement to exceed vertical movement, preserving natural vertical scrolling.
- Presentation bag and wishlist use separate local storage keys. Snapshot cart entries are identified and checkout has no-data preview mode.
- Campaign video is below the hero, uses poster/preload none, has one play/pause/retry control, starts with audio only after click, and has no mute toggle.
- Fit discovery URLs now filter the product list and expose a removable fit chip.

## Viewport/device results

The following widths are required but **not browser-tested in this environment**: 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1366, 1440 and 1920 CSS pixels. No screenshots were captured, so no claim of rendered no-overflow or visual pass is made.

Physical Android Chrome: **not tested**. No phone connected to the dev server. Existing `docs/MOBILE_DEVICE_TESTING.md` provides same-LAN setup using Vite port 5173, API port 4000 behind `/api/v1`, exact origin allowlisting, and troubleshooting. The phone URL is `http://<current-laptop-LAN-IP>:5173/`.

## Automated evidence and gaps

- Navigation helper and Header wiring regression: passed 9 assertions.
- Typecheck/build/migration/commerce/business checks passed.
- Touch behavior, keyboard operation in browser, actual scrolling, image requests, API requests, browser console and performance were not exercised in a real browser/device. Server/browser runtime constraints are documented in `CODEX_RESUME_CHECKPOINT.md`.
