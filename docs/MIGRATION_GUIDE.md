# Public catalogue migration guide

## Source and local files

The source snapshot is in `data/migration/source-catalogue.json` and `.csv`; public WordPress content is in `data/migration/source-content.json`. `data/migration/asset-manifest.json` maps source URLs to local files and records hash, format, dimensions, association and permission state. The extraction report is `data/migration/migration-report.md`.

Current snapshot: 34 unique products; category memberships Denim Jeans 34, Premium Denim 12, Plus Size Denim 4; 188 size variants; 198 product image associations; 50 product-collection memberships; 136 related links; 8 campaign/editorial/brand associations; 204 unique downloaded URLs. These are source observations, not owner-approved commerce data.

All image associations require owner rights confirmation. All imported products must remain pending/draft, all operational inventory UNKNOWN with zero quantity, and all live price/field verifications pending until explicitly approved.

## Validate and preview

```sh
npm run test:migration
DATABASE_URL=postgresql://USER:PASSWORD@127.0.0.1:54329/nameless_dev npm run import:catalogue -- --dry-run
```

Use a local isolated development database only. The importer validates the full manifest and assets before planning. It accepts only local `nameless_dev` for a write and uses source IDs/keys and upserts to remain idempotent.

## Import

After local PostgreSQL is provisioned and migrations have been applied, set `DATABASE_URL` only in the local environment and run:

```sh
npm run import:catalogue
```

The script does not reset or delete the database. It records historical source price/availability separately from operational current price and stock. Repeat imports update pending source observations and retain already owner-verified operational fields. Review counts and safe states after import.

## Current verification state

The manifest assertions and importer dry-run passed on 2026-12-10. The historical migration report states the import was previously run twice and was stable. This session could not connect to a database because no URL or running service was available, so live counts and migration history require re-verification after local DB configuration.

## Development environment note

At resume verification on 2026-12-10 the importer dry-run and asset assertions passed, but no DB environment variable or local Compose service was available. Do not infer current DB row counts from the historical report alone. `npm run test:database` requires `DATABASE_URL_TEST`; it refuses to reset or drop databases. Re-run the idempotent import against local `nameless_dev` only after verifying the target URL and database availability.
# Resume update — 2026-12-10

The owner has now authorized official NAMeless product-gallery image reuse for this project. The importer sets these product image rows to `APPROVED` for display, while all product publication, current price, product/variant approval and live inventory states remain pending/unknown. This does not enable purchasability. Other campaign/editorial assets still require their own permission status. The migration importer was not executed in this resume because PostgreSQL availability/history could not be verified.

