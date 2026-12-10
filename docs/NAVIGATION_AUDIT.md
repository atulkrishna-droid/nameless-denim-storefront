# Navigation audit

Date: 2026-12-10

## Root cause

In the interrupted implementation, the route-close effect depended on `menuOpen` and called `closeMenu()` whenever the state changed to open, so the drawer could close immediately after a tap. The drawer is now rendered in a body portal, outside the clipped app shell. Earlier positioning/stacking issues were addressed by that portal implementation.

## Corrections

- Menu button toggles open and close states with a changing accessible label, `aria-expanded`, `aria-haspopup="dialog"` and `aria-controls`.
- Drawer and backdrop are portaled to `document.body`, above the clipped app shell.
- Drawer slides in, has a close button, and closes on backdrop click, Escape, route selection, or pathname change.
- Escape returns focus to the trigger. Focus moves into the drawer and Tab/Shift+Tab stay inside it.
- Document and body scrolling are locked while open and restored on close.
- The drawer includes Home, Shop All, Denim Jeans, Premium Denim, Plus Size Denim, About, Contact, Account, Wishlist and Cart using existing routes.
- Header and footer continue using the same original logo asset.
- Desktop navigation remains based on the existing route links.
- Motion duration becomes zero when reduced motion is requested.

## Route mapping reviewed

`/`, `/shop/`, `/denim-jeans/`, `/premium-denim/`, `/plus-size-denim/`, `/about/`, `/contact/`, `/account/`, `/wishlist/`, `/cart/` are present in the existing application route table.

## Verification status

`npm run test:navigation` passes 9 assertions across helper behavior and Header wiring. Typecheck/build pass. Actual repeated taps, backdrop, focus, Escape and route interaction remain unverified in a rendered browser: Vite listener is denied (`EPERM`) and Chrome executable is unavailable.
