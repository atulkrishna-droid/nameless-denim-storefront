# NAMeless owner handover

Updated: 2026-12-10

## Local setup

1. Install Node.js 20.19 or later and npm.
2. Run `npm ci` from the repository root.
3. Copy `.env.example` to `.env` without overwriting an existing local environment. Keep `.env` private and never commit it.
4. Start local PostgreSQL with `docker compose up -d postgres postgres-test`. These services use separate loopback-only ports and persistent Docker volumes.
5. Run `npm run db:validate` and, for a new local development database only, `npm run db:migrate:dev`.
6. In separate terminals run `npm run dev:server` and `npm run dev`.
7. Browse to `http://localhost:5173/`. Stop services without deleting data using `docker compose stop postgres postgres-test`.

Do not use `docker compose down -v`, `prisma migrate reset`, or production migration commands as routine development steps.

## Catalogue and assets

- The source catalogue snapshot contains 34 discovered products, 188 historical variant/size observations, 198 product-image associations and overlapping category memberships. It is not a live inventory feed.
- The imported snapshot is used in development/presentation mode; production displays only products returned as approved/published by the backend.
- Before publication, review product identity, descriptions, current INR transaction price, SKU, size variants, stock, fit taxonomy, image rights and product-to-image mapping. Keep inventory unavailable until a current provider/owner inventory value is verified.
- Original owner assets and the optimized video are registered in `ASSET_REGISTER.md`. Do not overwrite originals or use `dist/` as the source directory.
- Do not insert presentation products into approved product data or treat sample feedback as genuine reviews.

## Customer and commerce operations

- Account APIs cover registration, login/session, profile and addresses. Email verification/reset delivery is not configured.
- Guest cart and wishlist persist locally. Authenticated wishlist uses the API. Cart-to-account synchronization is not connected.
- Source snapshot items use a separate presentation bag. No order, payment, stock reservation, fulfilment or customer-detail submission is available from presentation checkout.
- Configure an approved payment provider, verified inventory, shipping/tax rules, transactional email, order lifecycle, refunds, monitoring and support process before enabling production commerce.

## Ownership

The brand owner should control the private GitHub repository, domain/DNS, hosting account, production database, backups and payment/provider credentials. See `GITHUB_HANDOVER.md`, `HOSTING_GUIDE.md` and `DEPLOYMENT_CHECKLIST.md`. Current GitHub authentication is unavailable, so the repository has not been uploaded.
