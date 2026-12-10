# Shop by Fit design audit

Updated: 2026-12-10

## Existing behavior retained

Fit options continue to come from `getCatalogueFitOptions(products)`, and counts come from products whose existing `fits` field includes the selected option. Each card links to `/shop/?fit=<encoded-fit>`. `CatalogPage` applies that query to its product set, shows the active fit and exposes “Clear fit.” Search, collection scoping, sorting and the existing filter state model are unchanged.

## Refinement

- Promoted the heading and supporting sentence into a balanced section header.
- Replaced the cramped mini-tiles with image-led cards, portrait crops, clear fit names, actual result counts, a numbered marker and an explicit Explore fit cue.
- Cards use distinct approved product images where available. A local set prevents reusing the same image for multiple fit cards; when an approved distinct image is unavailable, a neutral charcoal typography treatment is used instead.
- Added responsive 3-column desktop, 2-column mobile, and single-column narrow-phone layouts, with focus, hover and touch-friendly card surfaces.
- No fit categories, product claims, image assets, or catalogue data were invented.

## Functional verification

Source inspection confirms the card URL, query application, active-filter presentation and removal path. The catalogue regression suite passed (11 assertions). A rendered browser interaction test was unavailable, so visual click-through and the post-navigation rendered results remain unverified.
