# Shopping bag repair and verification

Updated: 2026-12-10

## Root cause and correction

The reported Bag (1) → Bag (3) jump came from cart hydration. Both `validateCartLines` and presentation-cart restoration appended `...addCartLine(result, line)` to the accumulated result. `addCartLine` returns the complete updated bag; when a second distinct line was restored, the first line was appended a second time. `useCart` dispatches a storage synchronization event after an add, causing the bad rehydration immediately after the write.

Hydration now merges each validated line once, writes the canonical result back to storage and remains idempotent on repeated synchronization. Real cart line identity is product ID plus selected size. Previously stored SKU-based identities migrate to the canonical product-size identity. Duplicate valid legacy lines consolidate their quantities; malformed JSON is safely cleared.

## Preserved behavior

- Real lines require a publishable product, verified price, verified in-stock variant and valid quantity. Product and variant data are regenerated from the current catalogue during hydration; stored prices and images are not trusted.
- Presentation lines remain in separate storage and cannot pass real-cart validation or create real orders.
- Same product and size additions increment one line. Different sizes use separate lines. Quantity changes, removal, count and subtotal are line-specific; money arithmetic uses integer paise.
- Rapid duplicate submissions for the same line are suppressed briefly. Existing backend purchase gates are unchanged.

## Verification — 2026-12-10

- `npm run test:commerce` passed. Coverage includes distinct products, repeated same-variant additions, separate sizes, individual quantity updates/removal, count/subtotal, persistence, repeated hydration, legacy identity migration, duplicate-line consolidation, corrupted storage and presentation-cart separation.
- `npm run test:navigation` passed (9 assertions).
- `npm run test:catalogue` passed (11 assertions).
- `npm run test:migration` passed (34 products, 188 variants and 198 image associations validated).
- `npm run test:video` passed (11 assertions).
- `npm run test:business` passed (21 assertions).
- `npm run db:validate`, `npm run typecheck`, `npm run build` and `npm audit --offline` passed; offline audit reported 0 vulnerabilities.
- `npm run test:server` compiled the server, but its API test file exited before reporting subtests; the runner supplied only a generic `test failed` result.
- `npm run test:database` did not run because `DATABASE_URL_TEST` is unset.

No live database or browser integration was exercised as part of this cart fix.

## Current limits

- The approved published catalogue is empty. Imported source snapshot products are presentation-only; their prices and size observations do not represent live transaction prices or stock.
- Authenticated persistent cart API exists, but the guest storefront bag is not synchronized to it. Local persistence is not account synchronization.
- Payment, order creation, reservation, fulfilment and checkout submission remain disabled.
- UI/touch behavior and browser storage across a real browser restart were not visually tested in this environment.
