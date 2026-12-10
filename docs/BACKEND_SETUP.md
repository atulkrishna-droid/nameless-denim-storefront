# Backend setup (Phase 6)

This repository contains a Vite/React frontend and a separate Express 5 TypeScript API. PostgreSQL persistence uses Prisma 7 with its PostgreSQL driver adapter. The published product catalogue intentionally remains empty until approved records are provided.

## Requirements

- Node.js 20.19 or newer (the inspected environment used Node 20.20.2).
- npm.
- Docker Engine with Compose for the documented local PostgreSQL instances, or a separately provisioned PostgreSQL database.

## Local setup

1. Install the locked dependencies and create a local environment file without replacing an existing one:

   ```sh
   npm ci
   cp -n .env.example .env
   ```

   `.env.example` contains development-only local values, never production credentials. `.env` is ignored by Git. Change values only for your local environment. Do not reuse the development database URL as a production secret.

2. Start the isolated development and test PostgreSQL services. Both bind to loopback only; the test database uses a separate port and database name:

   ```sh
   docker compose up -d postgres postgres-test
   ```

3. Validate schema and apply forward-only migrations to the configured development database:

   ```sh
   npm run db:validate
   npm run db:migrate:dev
   ```

   The migration command requires `DATABASE_URL`. It refuses to run against production unless an approved deployment explicitly sets `ALLOW_PRODUCTION_MIGRATIONS=true`. Do not use destructive reset commands against any shared database.

4. Run the API and frontend in separate terminals:

   ```sh
   npm run dev:server
   npm run dev
   ```

The development API listens on `0.0.0.0:4000`; Vite proxies `/api/v1` and `/health` to its loopback port. Vite listens on `0.0.0.0:5173` for trusted-LAN device testing. The API readiness route is `/health/ready` and requires a database connection. See [`MOBILE_DEVICE_TESTING.md`](MOBILE_DEVICE_TESTING.md) for exact Android steps, exact development-origin allowlisting and firewall guidance.

5. Run tests:

   ```sh
   npm run test:server
   npm run test:database
   npm run test:commerce
   npm run test:business
   ```

   `test:database` requires `DATABASE_URL_TEST`; its runner refuses non-local hosts and database names that do not end with `_test`. It applies forward migrations and test data is cleaned up by the suite. It does not reset/drop the database. Never point this variable at production or a shared database.

To stop local containers while preserving their databases, run `docker compose stop postgres postgres-test`. Do not add `-v` if you need to preserve local DB data.

## Environment configuration

- `NODE_ENV`: `development`, `test`, or `production`.
- `PORT`: API listen port.
- `DATABASE_URL`: PostgreSQL URL for the API and development migrations.
- `DATABASE_URL_TEST`: isolated test database URL.
- `ALLOWED_ORIGINS`: comma-separated exact browser origins. Production must contain only approved HTTPS storefront origins. Do not add development LAN origins here.
- `DEV_ALLOWED_ORIGINS`: optional comma-separated exact origins used only when `NODE_ENV=development`; set this to the phone-facing Vite origin (for example `http://<laptop-lan-ip>:5173`) for mutation-origin checks. It has no effect in production.
- `SESSION_TTL_HOURS`: opaque server-session lifetime.
- `LOG_LEVEL`: request log verbosity; request logs intentionally omit request bodies, credentials, cookies, tokens, and query values.
- `VITE_API_BASE_URL`: frontend API base path; normally `/api/v1` behind the same-origin proxy/reverse proxy. Android LAN development should retain this relative base, not use `localhost`.

For production, supply unique database credentials and secrets through the hosting platform's secret manager, terminate HTTPS, set exact CORS origins, and ensure secure cookies can be used. Do not commit `.env` or expose server-only environment variables to Vite. Production migration approval is a deployment action and must not be left enabled in runtime configuration.

## Current integration boundaries

- Registration stores an Argon2id password hash but leaves the account unverified. Login is blocked until email verification. No email provider is configured, and the API does not claim a verification/reset email was sent. Reset and verification accept only valid, previously issued token hashes; token delivery/issuance needs an approved email integration.
- The frontend API client provides typed request boundaries, but the existing account/cart/wishlist screens are not yet switched from guest/local behavior to server persistence. There is no unsafe guest-cart merge.
- Cart APIs require an authenticated customer and revalidate approval, verified price, image permission, SKU, variant, inventory and server-side totals.
- Product API returns only approved/published data and is currently empty. Do not seed fictional catalogue records.
- Order history is a read-only foundation. Order creation returns unavailable; payment records are schema only. Payment, shipping, tracking, newsletter and transactional email providers are not selected or enabled.
- API rate limits currently use an in-process store. Before running multiple API instances, configure an approved shared limiter store and deployment-level edge protections.
- Session and token expiries are enforced, but scheduled cleanup/retention policy needs an owner decision.

## API outline

All routes are versioned under `/api/v1`:

- `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify-email`; `GET /auth/me`.
- `GET/PATCH /customers/me`; address list/create/update/delete/default routes under `/customers/me/addresses`.
- `GET /products`, `GET /products/:slug`.
- Authenticated cart read/write/validate and wishlist read/write under `/cart` and `/wishlist`.
- Authenticated order history/read routes. `POST /orders` is intentionally disabled.

Responses use `{ data }` on success and `{ error: { code, message, requestId } }` on failure. Production responses do not expose stack traces or database details.

## Resume verification note (2026-12-10)

The source migration manifest and importer dry-run validate 34 products, 188 variants, 198 image rows, 50 collection memberships and 136 relations. The historical migration report describes an earlier successful idempotent import, but the current environment had no `.env`, `DATABASE_URL`, `DATABASE_URL_TEST`, or running Compose database service, so fresh DB state/import verification was not possible. The migration test suite, schema validation and frontend/server build pass. Database integration tests require an isolated local `*_test` database. Server HTTP tests require loopback listening; the current sandbox rejects `127.0.0.1` binds with `EPERM`. See `docs/PHASE_6_REVIEW.md`.

The storefront account screens and wishlist use authenticated APIs. Guest cart/wishlist remain local. Account cart synchronization awaits owner-approved published products with verified current price, image rights, SKU and live inventory. Do not interpret the local guest cart as persisted to an account.
