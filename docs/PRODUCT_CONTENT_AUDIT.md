# Product content and image audit

Date: 2026-12-10

## Reconciliation

| Measure | Verified result | Evidence |
|---|---:|---|
| Public source product target | 34 | Both source APIs and extraction metadata agree |
| Unique products extracted | 34 | `data/migration/source-catalogue.json`; migration assertions pass |
| Products in migration/import plan | 34 | Importer in-memory dry-run |
| Current database products | Unknown in this execution | No `DATABASE_URL` or reachable DB service; prior report is historical only |
| Product image associations | 198 | Catalogue manifest and migration assertion |
| Local product image files | 198 across 34 product folders | Filesystem count |
| Products with at least one local image | 34 | Product folder/file reconciliation |
| Product gallery associations | 198 total; per-product multiple images | Manifest associations; independently connected DB/UI records not checked against a live DB |
| Observed current INR prices | 34 at extraction | Historical source observation only; zero transaction price approvals claimed |
| Product descriptions | 28/34 have public description text | Migration report |
| Product-level SKU | 0/34 | Migration report |
| Variant SKU | 0/188 | Migration report |
| Historical variant stock | 145 in stock, 43 out of stock at capture | Timestamped source snapshot only; operational stock remains unknown |
| Duplicate products | 0 source IDs/slugs | Migration validation |
| Failed source image downloads | 0 in original migration report | Historical report; local asset assertions currently pass |

## Categories

Overlapping source memberships: Denim Jeans 34, Premium Denim 12, Plus Size Denim 4; 50 total product-collection memberships. These are source taxonomy values, not owner-approved classifications.

## Missing/unverified information

No source SKU values were available. Six source products have absent/empty description text. Current product prices, sizes, live inventory, sale state, fit/colour/wash mappings, composition/care, category assignment, image reuse permissions, and product publication status require owner review. Source stock and prices are historical observations and must not be used for purchasing.

## Image permission and product publication

All product images and other acquired asset associations remain `needs-owner-confirmation`. Public accessibility does not grant reuse permission. No product is approved or published; no product can be purchased. Retain source URL, local path, dimensions, MIME type and hash in the asset manifest. No generated imagery is presented as product photography.

## Database status

The importer dry-run passed and planned 34 products, 188 variants, 198 images, 50 memberships and 136 relations. The previous migration report says a local PostgreSQL import was performed twice, but current rows/history could not be independently read because this environment has no database URL/service. Do not represent imported database counts as freshly verified.
# Resume update — 2026-12-10

The owner has explicitly authorized reuse of official NAMeless product photographs for this project. The 198 product-gallery associations are therefore project-authorized, recorded as such in `data/migration/asset-manifest.json`, and permitted for display in product cards and galleries. This authorization does not approve product publication, current prices, SKUs, live inventory, or payment use. Imported records remain pending/draft and source sizes remain snapshots. Owner-supplied editorial/collection images are registered independently in `ASSET_REGISTER.md`.

