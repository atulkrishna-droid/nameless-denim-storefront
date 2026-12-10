# Typography responsive test record

Updated: 2026-12-10

## Viewport matrix

| CSS width | Browser rendered | Status |
|---:|---|---|
| 320 | No | Unverified: browser executable/server bind unavailable |
| 360 | No | Unverified: browser executable/server bind unavailable |
| 375 | No | Unverified: browser executable/server bind unavailable |
| 390 | No | Unverified: browser executable/server bind unavailable |
| 414 | No | Unverified: browser executable/server bind unavailable |
| 430 | No | Unverified: browser executable/server bind unavailable |
| 768 | No | Unverified: browser executable/server bind unavailable |
| 1024 | No | Unverified: browser executable/server bind unavailable |
| 1280 | No | Unverified: browser executable/server bind unavailable |
| 1366 | No | Unverified: browser executable/server bind unavailable |
| 1440 | No | Unverified: browser executable/server bind unavailable |
| 1920 | No | Unverified: browser executable/server bind unavailable |

The project’s previous browser attempts could not start Vite because the environment rejected the localhost/LAN bind with `EPERM`; Chrome was unavailable. No screenshots were captured and no phone was connected. CSS breakpoints have been inspected, but they are not evidence of rendered viewport verification.

## Responsive CSS adjustments

- Desktop/tablet navigation retains its existing two-row header and uses legible 13–14px labels.
- Mobile drawer links remain 15px with the established touch-sized rows.
- Product names/prices, inputs, body copy, controls and filter labels now meet the requested readable scale; mobile card names retain 15–16px.
- Fit cards reflow from three columns to two at the mobile breakpoint and one at 390px and below.
- Hero display styles, logo dimensions/positioning, and video behavior were not changed.

## Outstanding verification

Rendered clipping/overflow, exact line wrapping, actual contrast sampling, touch target behavior, and visual quality at all listed widths require a browser session. Android hardware testing remains separate and was not performed.
