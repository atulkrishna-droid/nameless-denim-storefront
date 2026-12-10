# NAMeless — The Denim Project

Existing React/TypeScript/Vite storefront with an Express/Prisma API. The current workspace includes the NAMeless design, source catalogue snapshot, owner-supplied assets, separate presentation bag, account API foundations and PostgreSQL migrations.

## Current status

This is a local development and presentation storefront, not a production commerce system. The source snapshot contains 34 products and 198 product-image associations. Source prices and sizes are historical observations; live stock and transaction prices are unapproved. Presentation bag lines are local-only. Payment and order creation are disabled.

## Local development

Requirements: Node 20.19+, npm and Docker Compose for PostgreSQL.

```sh
npm ci
cp -n .env.example .env
docker compose up -d postgres postgres-test
npm run db:validate
npm run db:migrate:dev
```

The development and test databases use separate loopback ports and named volumes. Do not use destructive volume removal or database reset commands. Start the API and storefront in separate terminals:

```sh
npm run dev:server
npm run dev
```

Open `http://localhost:5173/`. Vite proxies relative `/api/v1` requests to the local API on port 4000. See [Backend setup](docs/BACKEND_SETUP.md) and [Android LAN testing](docs/MOBILE_DEVICE_TESTING.md).

## Checks

```sh
npm run typecheck
npm run build
npm run test:navigation
npm run test:video
npm run test:catalogue
npm run test:migration
npm run test:commerce
npm run test:business
npm run db:validate
npm audit --offline
```

`npm run test:server` needs permission to bind loopback sockets. `npm run test:database` requires a separate local `DATABASE_URL_TEST`; see the setup guide. Browser and Android tests need an available browser/device environment.

## Owner and release notes

- [Owner handover](docs/OWNER_HANDOVER.md)
- [Shopping bag audit](docs/SHOPPING_BAG_AUDIT.md)
- [GitHub handover](docs/GITHUB_HANDOVER.md)
- [Hosting guide](docs/HOSTING_GUIDE.md)
- [Deployment checklist](docs/DEPLOYMENT_CHECKLIST.md)
- [Final project report](docs/FINAL_PROJECT_REPORT.md)

Do not deploy or enable payment/order creation until product, price, inventory, content, provider, security and browser/device release gates are approved.
