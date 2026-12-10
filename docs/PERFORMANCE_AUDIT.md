# Performance audit

Updated 2026-12-10.

## Implemented / measured

- Homepage and secondary routes are lazy loaded by React Router; below-fold product/editorial images use lazy loading and image dimensions.
- Campaign video is not loaded on initial page load (`preload="none"`). An IntersectionObserver starts an audible autoplay attempt only near view unless reduced motion or Save-Data is active. The 8.75 MB optimized campaign rendition retains the source AAC stream; the 132.8 MB original remains preserved.
- Vite Rollup manual chunks separate React (`react-vendor`) and Framer Motion (`motion-vendor`) from the application entry.
- Latest `npm run build` output: app entry 197.08 kB (44.90 kB gzip), React vendor 221.86 kB (69.04 kB gzip), motion vendor 126.76 kB (41.68 kB gzip). Route chunks include HomePage 18.51 kB (5.95 kB gzip). No chunk exceeds 500 kB; the previous 546 kB warning is resolved.
- `npm audit --offline --audit-level=low` reports 0 vulnerabilities from the local audit data.

## Not measured

No real browser trace, Core Web Vitals, throttled network run, mobile CPU test, memory profile, image transfer timing or layout-shift score was captured. Vite could not bind in the environment (`EPERM`); Chrome and Android runtime testing were unavailable. No performance score or mobile-network pass is claimed.
