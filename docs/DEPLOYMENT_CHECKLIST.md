# Deployment checklist

Updated: 2026-12-10

Current release status: **not ready for production**. No deployment is authorized or performed.

## Owner and infrastructure

- [ ] Owner-selected frontend/API host and service accounts.
- [ ] Owner-controlled domain and DNS access; TLS verified.
- [ ] Private production PostgreSQL configured with encrypted/private access and tested restore.
- [ ] Production secrets stored in a secret manager; no `.env` or database dump in the release artifact.
- [ ] Exact production CORS origins and secure cookie/session behavior verified.
- [ ] Monitoring, alerting, request-log redaction, rate-limit strategy and incident contact defined.

## Catalogue and legal readiness

- [ ] Every product field reviewed and approved.
- [ ] Current transaction INR prices approved; source snapshot values reconfirmed.
- [ ] SKU and variant identities verified.
- [ ] Live stock source and unavailable-item behavior tested.
- [ ] Product image mapping and publication rights approved.
- [ ] Customer policies, business/support details, shipping/tax, returns and delivery claims approved.
- [ ] Genuine review source approved; presentation samples removed or kept clearly labelled.

## Commerce and providers

- [ ] Payment provider, webhook verification and refund process configured and tested in provider sandbox.
- [ ] Order creation, idempotency, stock reservation and failure recovery reviewed before enabling.
- [ ] Shipping/fulfilment, transactional email, password reset/verification, tracking and newsletter providers configured as needed.
- [ ] Checkout totals and all server-side price/variant/inventory checks independently tested.
- [ ] Presentation-only catalogue and bag cannot enter order creation.

## Release verification

- [ ] Typecheck, build, all unit/integration tests, security audit and database tests pass in CI.
- [ ] Migrations reviewed, backed up and applied as an approved release step; no database reset.
- [ ] Browser QA across required desktop/mobile widths and actual Android Chrome test completed.
- [ ] Accessibility and performance review completed against production routes.
- [ ] Private GitHub repository, protected default branch, owner access and recovery access verified.
- [ ] Rollback, backup restore, incident response and post-release smoke checks documented.

Any unchecked required item blocks production deployment. Payment/order creation remains disabled.
