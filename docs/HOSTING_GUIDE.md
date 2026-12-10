# Hosting guide

Updated: 2026-12-10

No hosting vendor or production environment has been selected. This is a deployment planning guide; the storefront has not been deployed and is not production-ready.

## Application shape

- Frontend: Vite production build from `npm run build:frontend`; deploy the contents of generated `dist/` to a static host or serve through an approved reverse proxy.
- API: Express service built by `npm run build:server`; run `npm run server` with production environment variables.
- Database: managed PostgreSQL with encrypted connections, private networking and automated backups. Apply reviewed forward migrations with `npm run db:migrate:deploy` only as an explicitly approved release operation.
- API requests use relative `/api/v1`; production hosting must route that path to the API and preserve same-origin session cookies where possible.

## Production environment

Use the hosting platform’s secret manager for production `DATABASE_URL`, exact `ALLOWED_ORIGINS`, session configuration and provider credentials. Keep `DEV_ALLOWED_ORIGINS` empty/unused in production. Set `NODE_ENV=production`, terminate TLS, enable secure cookies, limit database ingress, and configure logs/alerts without recording passwords, tokens, cookies, request bodies or sensitive query values.

Do not reuse local credentials from `.env.example` or expose server secrets through `VITE_*` variables. Do not enable `ALLOW_PRODUCTION_MIGRATIONS` as a permanent runtime setting.

## Domain, TLS and routing

After selecting owner-controlled hosting, configure the custom domain in that provider, publish only the DNS records it specifies, issue TLS certificates, and confirm the canonical host, redirects, CORS origin and cookie behavior. Exact DNS record names/values cannot be supplied until the provider and domain are selected.

## PostgreSQL backups and recovery

Configure automated encrypted backups and point-in-time recovery with a retention period approved by the owner. For a manual logical backup, use the provider’s secure connection and store output outside the repository, for example:

```sh
pg_dump --format=custom "$DATABASE_URL" --file="nameless-$(date +%F).dump"
```

Protect and encrypt the dump, restrict access and test restore procedures in a separate non-production database. Never commit dumps to Git.

## Readiness boundary

Do not deploy until product approvals, current price/inventory validation, policies/business information, email/payment/shipping providers, production database, observability, security review, browser/mobile QA, owner access and rollback/backup procedures are complete. See `DEPLOYMENT_CHECKLIST.md`.
