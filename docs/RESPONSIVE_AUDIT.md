# Responsive audit

Date: 2026-12-10

The CSS includes mobile-specific header, hero, collection, catalogue, cart, footer and form layouts, plus reduced-motion rules. This is implementation review only; it is not evidence of rendered viewport verification.

## Required viewport status

| CSS width | Browser tested | Notes |
|---:|:---:|---|
| 320 | No | Requires rendered check; no overflow claim made. |
| 360 | No | Requires rendered check. |
| 375 | No | Requires rendered check. |
| 390 | No | Requires rendered check. |
| 414 | No | Requires rendered check. |
| 430 | No | Requires rendered check. |
| 768 | No | Requires rendered check. |
| 1024 | No | Requires rendered check. |
| 1280 | No | Requires rendered check. |
| 1366 | No | Requires rendered check. |
| 1440 | No | Requires rendered check. |
| 1920 | No | Requires rendered check. |

## Blocker and screenshots

`npm run dev -- --host 0.0.0.0` exits with `listen EPERM` in this execution environment, preventing browser access to the local app. No screenshots were captured; none are represented as verified. Save real captures under `docs/visual-audit/final/` after running the app in an environment that permits local networking.

## Follow-up

Inspect the homepage at every width above, with special checks at 320px, 390px and 768px. Exercise the drawer with touch and keyboard, and check catalogue, product, cart and wishlist layouts before closing this audit.

## Current video layout update

The One Idea. Every Fit. campaign panel now reserves a 9:16 portrait ratio matching the 900×1600 optimized video and poster. It uses lazy near-viewport playback and does not alter the Fit, Fabric, Finish layout. This is a source/CSS and build review only; the viewport table above remains untested.
