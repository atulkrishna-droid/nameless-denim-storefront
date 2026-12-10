# Accessibility audit

Updated 2026-12-10. Code review only; no rendered browser/assistive technology audit was available.

## Reviewed implementation

- Header uses semantic links/buttons, changing menu label, `aria-expanded`, `aria-controls`, a modal drawer portal, Escape/backdrop close, focus entry/containment/return, and scroll lock.
- Campaign control has an explicit accessible Play/Pause/Retry label and a screen-reader live status explaining audible autoplay success/block, pause, end and media failure. There is no mute toggle.
- Product gallery has labelled previous/next and thumbnail controls with `aria-pressed`, and a live image counter. Vertical touch scrolling is preserved while horizontal gestures change images.
- Forms use labels, autocomplete, input modes, inline errors, `aria-invalid` and error descriptions. Reduced motion is honored by motion components and video autoplay policy.
- Global visible focus ring and skip link are present; native dialogs are used for filters, cart and product dialogs.

## Not verified

Keyboard traversal, focus restoration, screen-reader announcements, contrast ratios, zoom/reflow, target sizing, browser audio controls and WCAG 2.2 AA conformance were not tested in a browser. No accessibility conformance claim is made. Vite binding returned `EPERM` and Chrome was unavailable.
