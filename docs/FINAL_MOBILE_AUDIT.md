# Final mobile audit

## Campaign and performance update — 2026-12-10

The lower campaign panel now matches the source portrait 9:16 ratio, loads only near the viewport, skips autoplay for reduced motion/Save-Data, and uses an explicit Play with sound fallback. No browser viewport or physical Android result was captured; all matrix cells remain “Not tested.”

Updated 2026-12-10. This records code review and test evidence, not a rendered-browser pass.

## Implemented

- Centered logo in a three-column header, original transparent red mark and folded-denim header backing; mobile controls are placed left/right without replacing the logo.
- Drawer backdrop, close button, Escape, route-change close, focus handling and scroll lock. Regression helper/Header wiring script passes 9 assertions.
- Hero stacks on narrow screens, collection cards become a vertical sequence, catalogue uses a two-column product grid, and gallery gestures prioritize horizontal movement while preserving vertical scroll.
- Snapshot sizes add only to the separate presentation bag. Checkout preview cannot send details, create orders or take payments.
- The campaign film is below the opening hero and starts with audio only after an explicit play action.

## Viewports

| CSS width | Browser result |
|---:|---|
| 320 | Not tested |
| 360 | Not tested |
| 375 | Not tested |
| 390 | Not tested |
| 414 | Not tested |
| 430 | Not tested |
| 768 | Not tested |
| 1024 | Not tested |
| 1280 | Not tested |
| 1366 | Not tested |
| 1440 | Not tested |
| 1920 | Not tested |

No screenshots were captured. Vite listener startup was denied with `listen EPERM` and Chrome DevTools could not find its configured Chrome executable. Therefore clipping, real page scroll, visual polish and touch interactions are unverified at every width. No physical Android phone connected. See `MOBILE_DEVICE_TESTING.md` for LAN steps.
