# Product gallery audit

Updated 2026-12-10.

## Implementation

- Product cards use the first official local product image and may crossfade to the second verified gallery image on mouse hover/focus. If only one image exists, the card applies a restrained scale.
- Product details and quick view provide previous/next controls, a position counter, thumbnail selection, reduced-motion-aware directional transitions, image error fallback and horizontal-dominant pointer/touch navigation with a 52 px threshold. Native vertical scrolling is preserved by gallery CSS.
- Only images marked approved for display enter gallery/card rendering. The owner explicitly authorized official NAMeless product gallery reuse for this project; 198 associations are marked `owner-authorized-for-project` in the manifest and imported with image permission approved for display.
- The folded header denim, collection images, WhatsApp fabric image and construction editorial are not used as product gallery images.

## Purchase safety

Source snapshot sizes can be selected for local presentation cart use only. Real cart insertion still requires approved product, verified current price, verified variant and verified in-stock status. Historical source availability is not live stock. Source products cannot create orders or payments.

## Verification

- Migration assertions validate all 198 image associations and file hashes/formats/dimensions.
- Catalogue/commerce tests validate source snapshot filters and presentation cart separation.
- Actual gallery clicks, drag/swipe, image load/failure and screenshots were not browser-tested because Chrome was unavailable and Vite could not bind in the sandbox. No physical Android test was performed.
