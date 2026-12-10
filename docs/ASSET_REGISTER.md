# NAMeless asset register

Updated 2026-12-10. The owner's exact `dist/assets/brand/` tree and `incoming/` subdirectory were inspected recursively before the production build regenerated `dist/`. Required assets were copied into permanent `public/assets/` paths only after confirming no conflicting files; copies matched the input SHA-256. Originals in `dist` at inspection time and the incoming/public source copies remain preserved. `dist/` is generated output and is not the permanent source of truth.

| Original filename | Served / derivative asset | Verified media details | Intended use | Provenance and status |
|---|---|---|---|---|
| `collection-denim-jeans.jpg` | `/assets/collections/collection-denim-jeans.jpg` | JPEG, 1024 × 1024, 66,912 bytes | Denim Jeans collection card and static homepage hero | Owner-supplied presentation image; male model. |
| `collection-premium-denim.jpg` | `/assets/collections/collection-premium-denim.jpg` | JPEG, 1638 × 2048, 375,940 bytes | Premium Denim collection card | Owner-supplied presentation image; male model/detail. |
| `collection-plus-size-denim.jpg` | `/assets/collections/collection-plus-size-denim.jpg` | JPEG, 461 × 691, 20,188 bytes | Plus Size Denim collection card | Owner-supplied presentation image; confident plus-size male model. |
| `fabric-detail-editorial.jpg` | `/assets/editorial/fabric-detail-editorial.jpg` | Grayscale JPEG, 2048 × 1536, 404,748 bytes | Fit, Fabric, Finish supporting image only | Owner-supplied editorial image. |
| `denim-construction-detail.jpg` | `/assets/editorial/denim-construction-detail.jpg` | JPEG, 1200 × 1200, 201,791 bytes | Denim construction editorial only | Owner-supplied editorial image; not a product photo. |
| `download.jpeg` | `/assets/brand/denim-folds-header.jpeg` | JPEG, 1322 × 736, 143,973 bytes | Folded black denim backing behind centered header logo only | Owner-supplied image; exclusive header placement. |
| `nameless-logo.png` | Existing `/assets/logo/nameless-logo.webp` | 370 × 170; transparent WebP (the `.png` named source contains RIFF/WebP bytes); 8,342 bytes | Centered header and footer identity | Owner supplied. Existing served asset is byte-identical to supplied source; original artwork and alpha retained. No recolour or filter. |
| `WhatsApp Image 2026-12-10 at 1.24.35 PM.jpeg` | `/assets/brand/incoming/WhatsApp%20Image%202026-12-10%20at%201.24.35%20PM.jpeg` | JPEG, 900 × 1600, 101,773 bytes | Fit, Fabric, Finish only | Owner supplied. Not a NAMeless product photograph. Not used in the logo or collection cards. |
| `Nameless_1_2.mp4` | Original `/assets/brand/incoming/Nameless_1_2.mp4`; delivery `/assets/brand/nameless-campaign-web.mp4`; poster `/assets/brand/nameless-campaign-poster.webp` | Source: 1440 × 2560 H.264 + stereo AAC 48 kHz, 30.125 seconds, 132,834,311 bytes. Delivery: 900 × 1600 H.264 + stereo AAC copied from source, 8,753,098 bytes. Poster: WebP 720 × 1280, 55,804 bytes. | One Idea. Every Fit. lower homepage campaign section | Owner supplied. Original retained unchanged. Optimized copy is 93.4% smaller; both streams confirmed with `ffprobe`. Playback is only started by visitor click; no mute control. |

All named source images above were SHA-256 compared against their permanent public copies; all comparisons matched. `nameless-campaign-web.mp4` is the only optimized video rendition; source and delivery both report 30.125 seconds and H.264 + AAC stereo streams. Product photos in `public/assets/products/` are the official NAMeless source gallery and reuse is explicitly authorized by the owner for this project. Their current-price, product, inventory and transaction approvals remain separate and pending. Non-product source campaign/editorial media remain `needs-owner-confirmation` unless separately owner supplied.

Source checksums recorded during staging:

- Logo source: `a509b8959dd08fa52229067fe68c03c631d0296f18927dd43da8b94cb90e1737`
- Denim JPEG: `001c3d262c00be7e4d62ad6b8e94af1fac0809964e69c9e7ec681f0bccf74cc0`
- Campaign MP4: `a5ad46c26f7597a96f9fc5a9eedea30deb5d09d1352d4ea45b70fb2c4eb95bbb`

No external stock or third-party photography was added.
