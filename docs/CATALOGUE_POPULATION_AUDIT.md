# Catalogue population audit

Updated 2026-12-10.

## Source snapshot and local data

- Public NAMeless products found/extracted: 34 unique product records, captured 2026-12-09.
- Local presentation catalogue: 34 source records in `src/data/sourceCatalogue.ts`.
- Source image associations: 198, stored under `public/assets/products/<slug>/`; all are mapped to their source product and have locally verified hashes/dimensions in the migration manifest.
- Product image reuse: owner explicitly authorized official NAMeless product gallery photography for this project. The importer now applies `APPROVED` image permission for those product records only. Owner-supplied collection/editorial imagery is separately registered.
- Product prices: source displayed INR values are preserved as observed snapshot amounts. Current prices are not approved for transactions.
- Variants: 188 historical size/availability observations. Live inventory remains unknown; source SKU values are not treated as verified SKU.
- Category memberships: Denim Jeans 34, Premium Denim 12, Plus Size Denim 4. Memberships overlap.
- Descriptions: 28 of 34 have captured source description text; fit candidates are source-derived and remain unverified as a controlled taxonomy.
- Gallery coverage: all 34 product records have image associations; actual image count per product follows the source manifest. No generated product imagery was added.
- Product duplicates: none in the 34 source IDs/slugs. Failed product image downloads: 0 in the recorded manifest.

## API and fallback behavior

- `getProducts()` calls the approved public product API first and the development import-preview API in development.
- Development source snapshot is a controlled fallback and fills products missing from the imported preview; API-approved products remain first and take precedence by slug.
- Production returns only products from the approved API. It does not silently inject the local snapshot.
- Source snapshot sizes can be selected only for local presentation cart entries. Real cart validation remains the existing approval/verified-price/verified-variant/in-stock gate.

## Publication and purchase status

- Imported products remain pending approval/draft. Product fields, live price and inventory are not transaction-approved.
- Unknown inventory cannot be purchased. No orders or payments are enabled.
- The database importer is idempotent and was not run in this resume because database availability/history could not be established.
- Test evidence: migration assertions passed (34 products, 188 variants, 198 images, hashes/formats/dimensions). Database row counts/history remain unverified.
