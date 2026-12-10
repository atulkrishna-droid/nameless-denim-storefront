# Typography audit

Updated: 2026-12-10

## Scope reviewed

Reviewed the shared stylesheet and responsive overrides in `src/styles/index.css`, the homepage type hierarchy in `src/pages/HomePage.tsx`, and route styles/selectors covering the header and drawer, catalogue, product detail, quick view, cart, checkout preparation, account-related shared controls, About, Contact, Help/FAQ, Journal, Stores, Tracking and policy pages. The app uses its existing Helvetica Neue/Helvetica body family and Arial Narrow/Helvetica display stack; no fonts or dependencies were added.

## Findings before refinement

- Shared controls and supporting text frequently used 8–12px: navigation (10–11px), buttons and links (9–10px), product names (10–11px), product descriptions (11px), filter labels (9–11px), form labels and feedback (10–11px), and much of the information-page copy (11–13px).
- Several mobile overrides reduced product names to 10px and size metadata to 8px.
- Secondary gray text often used `#888`/`#929292` on white, reducing readability.
- Shop by Fit sat in a narrow column beside its heading. Its small cards compressed the image, fit name and count into one 10px row, and did not present a clear explore action.
- The fit query and active removable fit chip were already functional; the presentation needed improvement without changing filtering behavior.

## Implemented type scale

- Body copy: 16px base with 1.55 body line height; longer editorial and product copy uses 16–18px with 1.65–1.8 line height.
- Hero supporting copy: responsive 16–18px. The DENIM / WITHOUT / LIMITS display heading and existing layout remain unchanged.
- Navigation: 14px desktop, 13px at intermediate tablet widths, 15px primary mobile drawer links.
- Main actions and links: 14–15px; inputs: 16px minimum.
- Product titles: 17px desktop and 15–16px mobile; prices: 18px; variant metadata: 13px.
- Forms, filters, FAQ text and customer information: 14–16px; low-priority metadata remains compact at 12–14px.
- Secondary copy now uses darker gray values for stronger contrast while preserving the black/gray/white/red brand palette.

## Coverage

The refinement covers the homepage, header/drawer, collection and fit discovery, product cards, catalogue tools, product detail/gallery controls, quick view, cart and checkout preparation, shared form components, About, Contact, Help/FAQ, Journal, Stores, Tracking, policy pages, and footer. Display typography, imagery, logo, campaign video, and page structure were preserved.

## Limits

No rendered browser or physical-device inspection was possible in this environment. Font wrapping, contrast sampling from final rendered pixels, and viewport-specific text clipping remain unverified; see `TYPOGRAPHY_RESPONSIVE_TEST.md`.
