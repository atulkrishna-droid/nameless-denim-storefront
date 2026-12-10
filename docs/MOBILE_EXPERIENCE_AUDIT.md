# Mobile experience audit

Date: 2026-12-10. **Status: source audit completed; real-device/browser verification pending.** No physical Android device connected and no browser viewport captures were available. Chrome DevTools reported the configured Chrome executable missing (`/opt/google/chrome/chrome`); ADB daemon and host interface inspection are restricted.

## Viewport checklist

| CSS width | Result | Evidence |
|---:|---|---|
| 320 | Pending | No browser available |
| 360 | Pending | No browser available |
| 375 | Pending | No browser available |
| 390 | Pending | No browser available |
| 414 | Pending | No browser available |
| 430 | Pending | No browser available |
| 768 | Pending | No browser available |
| 1024 | Pending | No browser available |
| 1280 | Pending | No browser available |
| 1366 | Pending | No browser available |
| 1440 | Pending | No browser available |
| 1920 | Pending | No browser available |

## Functional checks

All real-device checks are pending because a physical phone has not connected. This includes navigation/touch, search/filter/sort, product routes/images/gallery/size gating, wishlist/cart, forms/keyboard behavior, back navigation, focus/Escape, overflow, JavaScript console, network failures, performance, and scrolling. Product/cart purchase actions may remain unavailable because no products are owner-approved for purchase. Account registration cannot become verified until email delivery is configured.

## Screenshots

None captured. Save actual screenshots to `docs/visual-audit/` after capturing Home, open navigation, catalogue, filters, product detail/gallery, cart, checkout preparation, tablet Home, desktop Home/catalogue/product detail. Do not create empty or simulated screenshots.

## LAN preparation and limitations

Vite listens on all interfaces and proxies relative `/api/v1` requests to the development API; the development API binds to all interfaces for optional direct testing. Exact development origins remain allowlisted. Production origin checks and prior bind behavior are unchanged. See `docs/MOBILE_DEVICE_TESTING.md`. ADB daemon startup failed with `Operation not permitted` in this environment, and host LAN address discovery is restricted.

## Issues/corrections

- Corrected Vite development bind to `0.0.0.0` without embedding a machine-specific IP.
- Configured development API bind separately from non-development loopback binding.
- Added exact development-only origin override; production HTTPS origin validation remains unchanged.
- Kept frontend API base configurable with relative `/api/v1` default; no phone request targets `localhost`.
- Added 12-second API timeout and documented connection failure behavior.
- No visual corrections can be evidenced without screenshots. No viewport is marked passed.
