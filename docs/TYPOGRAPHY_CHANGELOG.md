# Typography changelog

Updated: 2026-12-10

- Added a shared reading scale in `src/styles/index.css`, retaining the existing brand font families and display hierarchy.
- Increased navigation, supporting copy, buttons, product names/prices, product details, filter controls, form labels/input text, account/customer-information copy, and footer text.
- Increased contrast of secondary text on light surfaces and dark footer surfaces.
- Kept compact labels and metadata in the 12–14px range; decorative cart-count numerals remain compact.
- Refined Shop by Fit heading, image cards, fit names, counts, explore affordances and responsive reflow in `HomePage.tsx` and the shared stylesheet.
- Fit images are selected uniquely from approved product galleries where possible, with a neutral typographic fallback where not.
- No product data, prices, routes, API behavior, logo, hero layout, campaign video, assets, or commerce rules changed.
- `npm run typecheck`, `npm run build`, all requested unit/assertion scripts, `npm run db:validate`, and offline npm audit passed. Browser/viewport and Android testing were not available; details in `TYPOGRAPHY_RESPONSIVE_TEST.md`.
