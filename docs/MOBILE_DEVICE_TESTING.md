# Android phone testing (development LAN)

Status: **prepared, not yet performed on a physical Android phone**. This environment could not start the ADB daemon (`Operation not permitted`), could not inspect host LAN interfaces, and has no confirmed connected device. Do not treat this guide or responsive CSS as device verification.

## Network arrangement

Preferred setup uses one origin:

```text
Android Chrome -> http://<laptop-lan-ip>:5173
                         Vite /api/v1 proxy -> http://127.0.0.1:4000
```

Vite listens on `0.0.0.0:5173`; the development API listens on `0.0.0.0:4000`. Frontend API calls default to relative `/api/v1`, never a phone-side `localhost`. The Vite proxy reaches the API over the laptop loopback. This keeps API calls, `SameSite=Lax` HTTP-only session cookies, and mutation-origin checks same-origin from Chrome’s perspective. The API CORS middleware is not needed for proxied calls.

Development exposes these ports to the laptop’s LAN. Use only on a trusted private network, keep the laptop firewall enabled except for narrowly allowing TCP 5173 (and TCP 4000 only if accessing the API directly), and stop both dev servers after testing. Do not use this configuration on a public network. Production origin validation remains exact HTTPS-only; the optional development origin override has no effect outside `NODE_ENV=development`. Production server binding behavior is unchanged from the prior implementation.

## Start the services

1. Connect the Android phone and laptop to the same trusted Wi-Fi network. Disable guest/client isolation or VPN routing that prevents peer access.
2. From the project directory, install/use the existing dependencies. Create `.env` from `.env.example` only if `.env` does not already exist; preserve existing values:

   ```sh
   cp -n .env.example .env
   ```

3. Start or confirm the local PostgreSQL development database. Do not remove volumes or use `down -v`:

   ```sh
   docker compose up -d postgres
   ```

4. Apply forward migrations if they have not already been applied:

   ```sh
   npm run db:validate
   npm run db:migrate:dev
   ```

5. Find the laptop’s Wi-Fi IPv4 address. On Linux:

   ```sh
   hostname -I
   ```

   Select the private LAN address for the active Wi-Fi network (often `192.168.x.x` or `10.x.x.x`), not a VPN, Docker, loopback, or public address.

6. Add the exact phone-facing Vite origin to `.env` under `DEV_ALLOWED_ORIGINS`, for example `DEV_ALLOWED_ORIGINS=http://192.168.1.25:5173`. This is required for API mutation-origin checks (registration/login/logout/profile/address/wishlist writes); Vite forwards the browser `Origin`. Do not use `*`. Restart the API after changing `.env`.

7. Start the API in terminal 1:

   ```sh
   npm run dev:server
   ```

8. Start Vite in terminal 2:

   ```sh
   npm run dev -- --host 0.0.0.0
   ```

   Vite is configured to listen on all interfaces even without the flag. The explicit flag makes the LAN intent visible in the command.

9. On Android Chrome open:

   ```text
   http://<that-laptop-lan-ip>:5173/
   ```

   Example shape only: `http://192.168.1.25:5173/`. Replace it with the address reported on this laptop. Confirm `/health/live` through the Vite proxy by opening `http://<laptop-lan-ip>:5173/health/live`; it should return a small JSON `ok` response. `/health/ready` additionally requires PostgreSQL.

## API base URL and direct API option

`VITE_API_BASE_URL` defaults to `/api/v1`, which is the recommended phone setup. Keep this value for proxied requests; no IP is required in source or `.env`.

If deliberately bypassing Vite’s proxy, set the local `.env` value (then restart Vite) to:

```env
VITE_API_BASE_URL=http://<laptop-lan-ip>:4000/api/v1
```

The development API is bound to all interfaces for this case. Add the exact storefront origin to development allowlisting only:

```env
DEV_ALLOWED_ORIGINS=http://<laptop-lan-ip>:5173
```

`DEV_ALLOWED_ORIGINS` replaces the development origin set only when `NODE_ENV=development`; values must be exact origins with no path or wildcard. The API’s CORS uses credentials and the frontend uses `credentials: 'include'`. Use the same laptop IP and HTTP scheme for both ports so the browser treats them as same-site; HTTP cookies cannot use `Secure` in development. The cookie remains `HttpOnly`, `SameSite=Lax`, and path-limited to `/api/v1`. Direct API requests still pass the same-origin mutation guard, which requires that exact `Origin`.

Do not use `localhost` in a frontend URL opened on the phone: that refers to the phone. Do not set a permanent LAN IP in source control. `.env` is ignored by Git.

## What to test on the real device

The published approved catalogue is currently empty and email delivery is unconfigured. Accordingly, product/cart purchase actions and account verification may correctly remain unavailable. Do not create test orders or alter the live NAMeless site. When the phone is connected, test and record:

- Homepage load, original logo, campaign images, scroll, no horizontal overflow.
- Mobile navigation open/close, tapping outside if applicable, Escape with a hardware keyboard, focus and back navigation.
- Search submit/empty result/error, collection navigation, filters and sorting.
- Product cards/details/galleries and swipe only for approved product records; verify unavailable variants cannot be selected or purchased.
- Guest wishlist/cart behavior where an approved purchasable product exists; otherwise verify the clear empty/unavailable states.
- Account/API status, registration/login validation, address forms and error states. Registration cannot complete verified login until email delivery is configured.
- Contact/checkout form keyboard, autocomplete, field visibility while the keyboard is open, validation and submit status. Confirm checkout does not create an order.
- Slow network and temporary disconnect behavior; API requests time out after 12 seconds with an honest error.
- Inspect Chrome remote debugging console/network if available; record failed requests, image sizes/load, layout shift and scrolling behavior.

Capture screenshots on the phone for home, open navigation, catalogue, filters, product detail/gallery, cart and checkout preparation. Transfer them to `docs/visual-audit/` only after actually capturing them. Do not report a check as passed without doing it.

## Troubleshooting

- **Phone cannot open Vite:** confirm both devices share Wi-Fi; use the active laptop Wi-Fi IPv4, check client isolation/VPN, allow inbound TCP 5173 in the laptop firewall, and confirm the Vite output says it is listening on the network.
- **Vite opens but API fails:** look for the API process on port 4000; request the Vite-proxied `/health/live`; check API startup logs and database readiness. Vite’s proxy target is laptop loopback, so the API does not need an independently reachable phone address in the preferred setup.
- **Database readiness fails:** confirm PostgreSQL service health, `DATABASE_URL` points to local `nameless_dev`, then run `npm run db:validate` and `npm run db:migrate:dev`. Preserve volumes.
- **Direct API CORS/origin failure:** prefer the Vite proxy. Otherwise set `DEV_ALLOWED_ORIGINS` to the exact `http://<laptop-lan-ip>:5173` origin, restart the API and Vite, and make sure frontend API base uses that same LAN IP with port 4000.
- **Authentication cookie missing:** use the same host/IP and scheme for storefront and API, leave `credentials: include` intact, check Chrome cookie policy, and avoid mixing `localhost`, `127.0.0.1`, and a LAN IP. The recommended proxy uses a single origin.
- **Images are broken:** check the image request URL/status in Chrome network tools and confirm it begins with `/assets/`; verify the corresponding local file and manifest entry. No external source image fallback is expected.
- **Firewall changes:** open only required ports on the trusted private network and remove temporary rules after the session. Never disable the firewall globally.

## Current actual verification boundary

As of 2026-12-10, no real phone has connected to this running storefront. ADB is installed but its daemon cannot start in this restricted environment (`Operation not permitted`); Chrome DevTools reports Chrome missing at `/opt/google/chrome/chrome`; host interface inspection is restricted. No phone screenshots, Chrome console/network captures, touch tests, mobile performance measurements or real-device pass results exist yet. When you connect the phone and open the LAN URL above, the actual test results can be recorded here.
