# Presentation data register

Updated 2026-12-10.

| Data | Source and location | Customer-facing role | Guard |
|---|---|---|---|
| 34 NAMeless product records | Official source snapshot `data/migration/source-catalogue.json`, presentation mapping `src/data/sourceCatalogue.ts` | Product catalogue, search/filter/sort, details, related products | Source capture date/URL retained; prices historical; inventory unknown; no real purchase. |
| 198 product gallery images | Official NAMeless source images under `public/assets/products/` | Product cards/details/galleries | Owner authorized reuse for this project; no fabricated angles; local image provenance retained. |
| Collection imagery | `src/data/editorialAssets.ts` and `public/assets/collections/` | Three editorial collection cards and first-screen static hero | Owner-supplied presentation images, male models. Plus-size image is a plus-size male model. Not product photography. |
| Fabric/detail imagery | `public/assets/brand/incoming/`, `public/assets/editorial/` | Fit, Fabric, Finish; construction editorial | WhatsApp close-up exclusive to Fit, Fabric, Finish. Folded image exclusive to logo background. |
| Customer feedback | `src/data/presentationReviews.ts` | Homepage presentation section | Clearly labelled illustrative sample; not genuine reviews or aggregates. |
| Cart lines | Browser localStorage: `nameless-denim-presentation-cart-v1` | Local shopping journey preview | Separate from real cart storage; historical price; no inventory reservation/order/payment. |
| Wishlist | Browser localStorage: `nameless-denim-presentation-wishlist-v1` | Local snapshot wishlist | Separate from guest and authenticated API wishlist modes. |

No invented stock, ratings, verified purchase badges, current transaction price, or order confirmation is included.
