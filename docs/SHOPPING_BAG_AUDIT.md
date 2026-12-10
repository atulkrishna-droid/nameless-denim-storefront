# Shopping bag repair and verification

Updated: 2026-12-10

## Changes

- Real lines retain stable product ID, product slug and selected variant identity (SKU when present, otherwise a product-size identity). Different sizes have different keys; same product/variant additions combine quantity.
- Presentation lines remain persisted under a different local-storage key from verified real-cart lines. Bag drawer and bag page now render these in explicitly separate groups with independent subtotals. Checkout preview lists presentation lines only; if both bags contain items, approved lines are shown separately and excluded from the preview subtotal.
- Cart service validates product/variant membership, approval, verified price, in-stock state and integer quantity. Presentation lines require source-snapshot metadata and never pass through real-cart validation.
- Cart requests are capped at 100 units, matching the existing server request schema. Rapid duplicate submissions for the same line are suppressed briefly; intentional later additions still increment quantity.
- Quantity changes and removals update persistent state and the cross-component cart event. Malformed JSON restores as an empty bag; stored records are regenerated against the current product/variant data rather than trusted for price or image.
- Unit prices remain represented in INR, while line totals/subtotals are accumulated as integer paise. Formatting displays up to two decimals only when applicable.
- Bag screens show product identity, image, selected waist size, unit price, quantity, line total and remove/change-size controls.
- Server variant readiness now rejects missing SKU, unverified variant/inventory, unavailable stock, non-integer stock values and zero stock. Product readiness rejects unverified status, missing approved image and non-finite/negative transaction prices. Existing server-side checks for publication, inventory quantity and server-calculated totals remain in place.

## Verification

`npm run test:commerce` passes 51 commerce and backend purchase-gate assertions, including:

- Add, same-variant increment and separate-size identity.
- Missing/foreign variants, unknown inventory, unverified price and quantity limit rejection.
- Quantity increase/decrease, removal, line total, multi-line subtotal and bag count.
- Persist/restore, corrupted JSON recovery and catalogue revalidation.
- Separate real/presentation storage and rejection of presentation lines from real-cart validation.
- Backend product and variant readiness checks.
- Rapid duplicate-add suppression, cooldown expiry, and separation between real and presentation add attempts.

`npm run typecheck` and `npm run build` passed. `npm run test:database` did not run because `DATABASE_URL_TEST` is unset. `npm run test:server` failed before subtests; the current execution environment denies the loopback listener. No live database or browser integration was available.

## Current limits

- The approved published catalogue is empty. Imported source snapshot products are presentation-only; their prices and size observations do not represent live transaction prices or stock.
- Authenticated persistent cart API exists, but the guest storefront bag is not synchronized to it. Do not represent local persistence as account synchronization.
- Payment, order creation, reservation, fulfilment and checkout submission remain disabled.
- UI/touch behavior and browser storage across a real browser restart were not visually tested in this environment.
