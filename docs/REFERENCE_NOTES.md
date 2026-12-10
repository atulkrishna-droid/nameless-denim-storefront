# NAMeless Denim reference and evidence notes

Last reviewed: 2026-12-10

## Project rules

- The live site is research input only. Do not modify or automate changes to it.
- Never fabricate products, live prices, SKU/inventory, reviews, policies, shipping promises, store facts or permission.
- The supplied logo remains original red, unmodified and identical in header and footer.
- Product imagery downloaded from public pages is local evidence only; public accessibility does not establish reuse rights.
- The storefront is not deployed and must not activate payment or create orders until configuration and approval exist.

## Migration evidence

`data/migration/source-catalogue.json` and `.csv` record the publicly accessible catalogue captured 2026-12-09. Both the public shop and API reported 34 products; 34 unique IDs/slugs were extracted. Category memberships are Denim Jeans 34, Premium Denim 12, Plus Size Denim 4 (overlapping). The manifest contains 188 size observations and 198 product-image associations. The asset manifest and local product folders record 198 product image files; acquisition does not confer rights.

The source reported historic size availability and current INR prices at capture time. No SKU was exposed, and that historical availability is not current inventory. Product details, pricing, categories, variants and images remain pending owner review. All product rows remain unpublished and non-purchasable.

The migration report describes a previous two-run import and stable database counts. The current working environment has no database URL or running service, so that database state was not reverified during resume execution. See `docs/MIGRATION_GUIDE.md` and `docs/RESUME_CHECKPOINT.md`.

## Brand and business facts

Previous public research records the brand story (Torino Fashion Store origin in 2018, NAMeless denim focus from 2022, Black Denim Project), the operating company, published contact details and one Coimbatore retail outlet. Treat these as provisional until owner confirmation. The public shipping and returns text contained contradictions and must not be republished as approved legal terms.

Public source pages and media are preserved in `data/migration/source-content.json`; content publication still needs review. No customer reviews or customer identity data are used in this storefront.

## Design references

Banana Club and GreyLongg were reviewed for general merchandising patterns such as campaign bars, category discovery, quick add, brand stories, editorial modules, service summaries and newsletter placement. Do not copy their language, logos, imagery, product material or exact layouts.

Approved direction: white/light-grey foundation; charcoal and black contrast; preserve the red NAMeless logo; premium denim editorial feel; responsive/mobile-first layout. Required viewport widths are listed in `docs/PHASE_7_FINAL_AUDIT.md` and remain browser-unverified.
# Asset and presentation correction — 2026-12-10

Owner authorization now covers the 198 official NAMeless product-gallery image associations for this project. Source price and extraction-time stock remain historical only; no transaction price or inventory is authorized by the image permission. Owner-supplied collection photos are distinct from official product photos: Jeans, Premium and Plus Size each use a different male fashion image. `download.jpeg` is only behind the centered logo. The WhatsApp close-up is only in Fit, Fabric, Finish.

