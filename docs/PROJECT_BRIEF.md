# NAMeless Denim — The Denim Project

## Purpose and current state

This repository contains an independently implemented React/TypeScript storefront and Express/Prisma PostgreSQL API for NAMeless Denim. The website is not deployed. The public NAMeless site was used as a source to capture a reviewable catalogue and public business references, not as an approved commerce feed.

Current source extraction: 34 unique products; Denim Jeans 34, Premium Denim 12 and Plus Size Denim 4 overlapping category memberships; 188 historic size observations; 198 product-image associations. Product/image data remains owner-review pending. The approved/published catalogue is empty; operational stock remains unknown, so purchase controls cannot enable products.

The API and storefront foundations support catalogue display, customer auth/profile/address, guest cart/wishlist, authenticated wishlist, checkout preparation and order history. Email delivery, published products, live inventory, cart purchase sync, order creation, payment, shipping, tracking and newsletter providers remain unconfigured or approval-gated.

## Approved visual direction

- White, off-white and light grey foundation; charcoal/black contrast.
- Preserve the supplied original red NAMeless logo exactly in header and footer; do not recolour it.
- Premium denim editorial appearance with generous space and product details.
- Mobile-first responsive behavior, accessible interactions and reduced motion.

## Evidence and owner inputs

See `docs/REFERENCE_NOTES.md`, `docs/MIGRATION_GUIDE.md`, `docs/PHASE_6_REVIEW.md` and `docs/PHASE_7_FINAL_AUDIT.md` for evidence, exact counts and verification limits.

Still needed: owner-approved catalogue fields/current INR price/SKUs/live inventory, photo rights and campaign assets, approved legal/policy copy, confirmed business/support/store facts, email and payment/fulfilment/tracking/newsletter providers, and production hosting/database decisions.

## Completion status

Source implementation is substantially complete for the planned storefront experience, but the project is not production ready. Fresh database import tests, server HTTP tests (loopback sockets blocked in current sandbox), browser/viewports/accessibility review, owner content approval and provider configuration remain outstanding. No live site was changed, no deployment occurred, and no payment/order was activated.
