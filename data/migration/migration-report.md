# Public catalogue migration report

- Captured at: 2026-12-09T19:43:17Z
- Source: https://namelessdenim.in
- Catalogue discovery: WooCommerce Store API reported 34 products over 1 page; WordPress product API also returned 34 records.
- Unique published products extracted: 34; duplicate IDs/slugs/issues: 0.
- Category memberships: {'denim-jeans': 34, 'premium-denim': 12, 'plus-size-denim': 4} (overlapping taxonomy memberships retained).
- Products with public description text: 28/34.
- Products with observed current INR price: 34/34.
- Products with a visibly different original/sale price: 0.
- Source product pages and size option records extracted: 34 products, 188 variants.
- Variant stock shown at extraction: 145 in stock; 43 out of stock; 0 unknown.
- Product-level observed SKU: 0/34; variant SKU: 0/188.
- Product image associations: 198; downloaded 198; failed 0.
- Campaign/editorial/brand asset associations: 8; downloaded 8; failed 0.
- Total unique source image URLs downloaded: 204; duplicate content associations by SHA-256: 2.
- All 206 source asset associations have permission state `needs-owner-confirmation`.

## Extraction and validation

All product records were obtained from public, unauthenticated WooCommerce/WordPress APIs and publicly linked product pages. The public shop and product API counts reconcile at 34. There were no duplicate source product IDs/slugs and no product-page or image-download failures. Product gallery and detail pages were independently retrieved. The source API provides one page with all products.

## Database import

The local development database has 34 products, 188 product variants, 198 product images, 50 product-collection memberships and 136 related-product links. Import was run twice; counts remained stable. All 34 products are `PENDING` and `DRAFT`; all 188 variants have operational inventory `UNKNOWN`, zero stock quantity and pending inventory verification. All 198 product images have pending permission. Source-observed price and historical size availability are stored separately from operational price/inventory.

## Source content and limitations

Twenty-one public WordPress pages/posts and six homepage image URLs are retained in `source-content.json` and the product manifest. Five blog articles were returned by the public REST API with title, publication date, excerpt/full public copy and featured image references; publication/use still needs owner review. Product descriptions were absent/empty for six records. The source exposed no SKUs on any product/variant. Source stock is a timestamped snapshot from product variant markup and is not live inventory. No original prices were visibly different from the current price in this capture.

## Asset permission

Local copies are in `public/assets/products/`, `public/assets/campaigns/`, `public/assets/editorial/` and `public/assets/brand/`. The asset manifest records original URL, local path, product association, actual file format, MIME type, dimensions, SHA-256, byte length and download status. Image permission remains `needs-owner-confirmation`; public accessibility does not establish reuse rights.

## Reconciliation and remaining review

The source reported 34 unique products and 34 were extracted. Taxonomy counts match: Denim Jeans 34, Premium Denim 12, Plus Size Denim 4. All product-level size records were captured from detail pages. Owner review is still required for product approval, current transaction prices, category/fit/description details, current live inventory/SKUs and photography reuse rights. No source records are enabled for purchase.
