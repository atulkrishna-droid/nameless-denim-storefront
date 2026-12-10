import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createApp } from '../../dist-server/app.js';
import { hashPassword, hashOpaqueToken } from '../../dist-server/utils/security.js';
import { productPurchaseReady } from '../../dist-server/modules/products/router.js';
import { isVariantPurchasable } from '../../dist-server/modules/cart/router.js';
import { parseEnvironment } from '../../dist-server/config/env.js';

process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
const origin = 'http://localhost:5173';
const config = { nodeEnv: 'test', port: 0, databaseUrl: 'postgresql://local:local@127.0.0.1:54329/nameless_dev?schema=public', allowedOrigins: new Set([origin]), sessionTtlHours: 168, logLevel: 'silent' };
let server;
let baseUrl;
let authenticatedToken = 'test-session-token-not-for-production';
let addressOwnerFilter;
let wishlistUpsertCount;
let lastPasswordHash;
let customerRecord;

const db = {
  $queryRaw: async () => [{ '?column?': 1 }],
  $transaction: async (work) => work(db),
  customer: {
    create: async ({ data }) => { lastPasswordHash = data.passwordHash; customerRecord = { id: 'customer-internal-id', status: 'ACTIVE', ...data, emailVerifiedAt: null, createdAt: new Date('2026-01-01T00:00:00Z') }; return customerRecord; },
    findUnique: async () => customerRecord,
    update: async ({ data }) => { customerRecord = { ...customerRecord, ...data }; return customerRecord; },
  },
  customerSession: {
    create: async ({ data }) => ({ id: 'session-internal-id', ...data }),
    findUnique: async ({ where }) => where.tokenHash === hashOpaqueToken(authenticatedToken) ? { customerId: 'customer-internal-id', revokedAt: null, expiresAt: new Date(Date.now() + 60_000), customer: { status: 'ACTIVE', emailVerifiedAt: null } } : null,
    updateMany: async () => ({ count: 1 }),
  },
  passwordResetToken: { findUnique: async () => null },
  emailVerificationToken: { findUnique: async () => null },
  customerAddress: {
    findMany: async ({ where }) => { addressOwnerFilter = where.customerId; return []; },
    findFirst: async ({ where }) => { addressOwnerFilter = where.customerId; return null; },
  },
  product: {
    findMany: async () => [],
    findFirst: async () => null,
  },
  wishlist: { upsert: async () => ({ id: 'wishlist-internal-id' }) },
  wishlistItem: { upsert: async (args) => { wishlistUpsertCount += 1; assert.ok(args.where.wishlistId_productId); return {}; } },
  order: { findMany: async () => [] },
};

before(async () => {
  const app = createApp({ db, config });
  server = createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => { if (server?.listening) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); });

async function call(path, { method = 'GET', body, headers = {} } = {}) {
  return fetch(`${baseUrl}${path}`, { method, headers: { ...(method === 'GET' ? {} : { Origin: origin }), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
}
const authHeaders = () => ({ Cookie: `nameless_sid=${encodeURIComponent(authenticatedToken)}` });

test('health liveness and readiness are explicit', async () => {
  const live = await call('/health/live');
  assert.equal(live.status, 200);
  assert.equal((await live.json()).data.status, 'ok');
  const ready = await call('/health/ready');
  assert.equal(ready.status, 200);
});

test('production origins must be exact HTTPS origins', () => {
  const base = { NODE_ENV: 'production', DATABASE_URL: 'postgresql://app:secret@db.example/nameless', ALLOWED_ORIGINS: 'https://store.example.com' };
  assert.equal(parseEnvironment(base).allowedOrigins.has('https://store.example.com'), true);
  assert.throws(() => parseEnvironment({ ...base, ALLOWED_ORIGINS: 'http://store.example.com' }), /must use HTTPS/);
  assert.throws(() => parseEnvironment({ ...base, ALLOWED_ORIGINS: '*' }), /exact origins/);
  assert.throws(() => parseEnvironment({ ...base, ALLOWED_ORIGINS: 'https://store.example.com/path' }), /exact origins/);
});

test('API rejects a disallowed mutation origin', async () => {
  const response = await fetch(`${baseUrl}/api/v1/auth/logout`, { method: 'POST', headers: { Origin: 'https://attacker.invalid' } });
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error.code, 'ORIGIN_NOT_ALLOWED');
});

test('registration validates input, hashes password and omits private fields', async () => {
  const invalid = await call('/api/v1/auth/register', { method: 'POST', body: { email: 'wrong', password: 'x' } });
  assert.equal(invalid.status, 400);
  const response = await call('/api/v1/auth/register', { method: 'POST', body: { name: 'Sample Customer', email: 'Person@example.com', phone: '+91 9876543210', password: 'a-secure-passphrase-22', passwordConfirmation: 'a-secure-passphrase-22' } });
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.data.customer.email, 'person@example.com');
  assert.equal(body.data.customer.emailVerified, false);
  assert.equal(body.meta.emailVerification.deliveryConfigured, false);
  assert.equal('passwordHash' in body.data.customer, false);
  assert.equal('id' in body.data.customer, false);
  assert.match(lastPasswordHash, /^\$argon2id\$/);
  assert.equal(await import('../../dist-server/utils/security.js').then(({ verifyPassword }) => verifyPassword(lastPasswordHash, 'a-secure-passphrase-22')), true);
});

test('login creates a hashed opaque session and HTTP-only SameSite cookie', async () => {
  customerRecord.emailVerifiedAt = new Date('2026-01-02T00:00:00Z');
  const response = await call('/api/v1/auth/login', { method: 'POST', body: { email: 'person@example.com', password: 'a-secure-passphrase-22' } });
  assert.equal(response.status, 200);
  const cookie = response.headers.get('set-cookie') ?? '';
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
  assert.match(cookie, /Path=\/api\/v1/i);
  assert.equal('id' in (await response.json()).data.customer, false);
});

test('login does not open a session before email verification', async () => {
  customerRecord.emailVerifiedAt = null;
  const response = await call('/api/v1/auth/login', { method: 'POST', body: { email: 'person@example.com', password: 'a-secure-passphrase-22' } });
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error.code, 'EMAIL_VERIFICATION_REQUIRED');
});

test('login failure is generic for unknown email', async () => {
  const previous = customerRecord;
  customerRecord = null;
  const response = await call('/api/v1/auth/login', { method: 'POST', body: { email: 'nobody@example.com', password: 'a-secure-passphrase-22' } });
  customerRecord = previous;
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error.message, 'Email or password is incorrect');
});

test('logout revokes the presented hashed session and clears the cookie', async () => {
  const response = await call('/api/v1/auth/logout', { method: 'POST', headers: authHeaders() });
  assert.equal(response.status, 204);
  assert.match(response.headers.get('set-cookie') ?? '', /Expires=Thu, 01 Jan 1970/i);
});

test('protected customer and order routes reject anonymous requests', async () => {
  assert.equal((await call('/api/v1/customers/me')).status, 401);
  assert.equal((await call('/api/v1/orders', { method: 'POST', body: {} })).status, 401);
});

test('address ownership filter is scoped to the authenticated customer', async () => {
  const response = await call('/api/v1/customers/me/addresses/private-address-id', { method: 'PATCH', body: { city: 'Other city' }, headers: authHeaders() });
  assert.equal(response.status, 404);
  assert.equal(addressOwnerFilter, 'customer-internal-id');
});

test('public product endpoint returns the empty approved catalogue', async () => {
  const response = await call('/api/v1/products');
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).data.products, []);
});

test('development import preview exposes observations without enabling purchase', async () => {
  db.product.findMany = async (args) => {
    if (args.where?.sourceProductId?.not === null) return [{
      sourceProductId: 700, name: 'Observed denim', slug: 'observed-denim', collection: 'DENIM_JEANS', collectionMemberships: [{ collection: 'PREMIUM_DENIM' }],
      approvalStatus: 'PENDING', publicationStatus: 'DRAFT', sourceObservedAt: new Date('2026-12-10T00:00:00Z'), sourceUrl: 'https://namelessdenim.in/product/observed-denim/', sourceObservedPriceInr: { toFixed: () => '1799.00' }, sourceObservedRegularPriceInr: null,
      collectionVerification: 'PENDING', description: 'Source text', descriptionVerification: 'PENDING', fits: ['BAGGY'], fitVerification: 'PENDING', colour: null, colourVerification: 'PENDING', wash: null, washVerification: 'PENDING',
      currentPriceVerification: 'PENDING', originalPriceInr: null, originalPriceVerification: 'PENDING', fabric: null, fabricVerification: 'PENDING', composition: null, compositionVerification: 'PENDING', careInstructions: null, careVerification: 'PENDING', sizeGuide: null, sizeGuideVerification: 'PENDING', newArrivalDate: null, newArrivalDateVerification: 'PENDING',
      variants: [{ size: 30, sourceSku: null, verification: 'PENDING', availability: 'UNKNOWN', sourceAvailability: 'AVAILABLE', sourceObservedAt: new Date('2026-12-10T00:00:00Z') }],
      images: [{ imageUrl: '/assets/products/observed-denim/image.webp', altText: 'Product image', permission: 'PENDING', displayOrder: 0, sourceUrl: 'https://namelessdenim.in/image.webp', sourceSha256: 'hash', width: 1200, height: 1500, sourceMimeType: 'image/webp' }], relatedAsSource: [],
    }];
    return [];
  };
  const response = await call('/api/v1/products/import-preview/all');
  db.product.findMany = async () => [];
  assert.equal(response.status, 200);
  const product = (await response.json()).data.products[0];
  assert.equal(product.currentPriceInr, '1799.00');
  assert.equal(product.currentPriceVerification, 'pending');
  assert.deepEqual(product.fits, ['baggy']);
  assert.equal(product.variants[0].availability, 'UNKNOWN');
  assert.equal(product.variants[0].sourceAvailabilityAtExtraction, 'in-stock');
  assert.equal(product.purchasable, false);
  assert.equal(product.images[0].permission, 'pending');
});

test('production import preview is hidden', async () => {
  const productionApp = createApp({ db, config: { ...config, nodeEnv: 'production' } });
  const productionServer = createServer(productionApp);
  await new Promise((resolve) => productionServer.listen(0, '127.0.0.1', resolve));
  const response = await fetch(`http://127.0.0.1:${productionServer.address().port}/api/v1/products/import-preview/all`);
  await new Promise((resolve) => productionServer.close(resolve));
  assert.equal(response.status, 404);
});

test('cart rejects client-supplied prices and unavailable product variants', async () => {
  const priceInput = await call('/api/v1/cart/items', { method: 'POST', body: { productSlug: 'sample', size: 30, quantity: 1, currentPriceInr: 1 }, headers: authHeaders() });
  assert.equal(priceInput.status, 400);
  const unavailable = await call('/api/v1/cart/items', { method: 'POST', body: { productSlug: 'not-published', size: 30, quantity: 1 }, headers: authHeaders() });
  assert.equal(unavailable.status, 409);
  assert.equal((await unavailable.json()).error.code, 'VARIANT_UNAVAILABLE');
});

test('cart rejects inventory without verified image, price, stock and SKU gates', async () => {
  db.product.findFirst = async () => ({ approvalStatus: 'APPROVED', publicationStatus: 'PUBLISHED', collectionVerification: 'VERIFIED', currentPriceVerification: 'VERIFIED', currentPriceInr: '1500.00', images: [], variants: [{ id: 'v', sku: 'T-30', size: 30, verification: 'VERIFIED', inventoryVerification: 'VERIFIED', availability: 'AVAILABLE', stockQuantity: 5 }] });
  const response = await call('/api/v1/cart/items', { method: 'POST', body: { productSlug: 'sample', size: 30, quantity: 1 }, headers: authHeaders() });
  assert.equal(response.status, 409);
  db.product.findFirst = async () => null;
});

test('server purchasing gates require product approval, verified collection and price, approved image, SKU and inventory', () => {
  const published = { approvalStatus: 'APPROVED', publicationStatus: 'PUBLISHED', collectionVerification: 'VERIFIED', currentPriceVerification: 'VERIFIED', currentPriceInr: '100.00', images: [{ permission: 'APPROVED' }] };
  assert.equal(productPurchaseReady(published), true);
  for (const field of ['approvalStatus', 'publicationStatus', 'collectionVerification', 'currentPriceVerification']) {
    assert.equal(productPurchaseReady({ ...published, [field]: 'PENDING' }), false, `${field} gate`);
  }
  assert.equal(productPurchaseReady({ ...published, currentPriceInr: null }), false, 'missing price gate');
  assert.equal(productPurchaseReady({ ...published, currentPriceInr: '-1.00' }), false, 'negative price gate');
  assert.equal(productPurchaseReady({ ...published, images: [{ permission: 'PENDING' }] }), false, 'image permission gate');
  const available = { sku: 'SKU-30', verification: 'VERIFIED', inventoryVerification: 'VERIFIED', availability: 'AVAILABLE', stockQuantity: 2 };
  assert.equal(isVariantPurchasable(available), true);
  for (const variant of [{ sku: null }, { verification: 'PENDING' }, { inventoryVerification: 'PENDING' }, { availability: 'UNKNOWN' }, { stockQuantity: 0 }]) {
    assert.equal(isVariantPurchasable({ ...available, ...variant }), false);
  }
});

test('wishlist uses a unique customer/product upsert', async () => {
  wishlistUpsertCount = 0;
  db.product.findFirst = async () => ({ id: 'product-internal-id' });
  const payload = { productSlug: 'published-product' };
  assert.equal((await call('/api/v1/wishlist/items', { method: 'POST', body: payload, headers: authHeaders() })).status, 200);
  assert.equal((await call('/api/v1/wishlist/items', { method: 'POST', body: payload, headers: authHeaders() })).status, 200);
  assert.equal(wishlistUpsertCount, 2);
  db.product.findFirst = async () => null;
});

test('order placement is disabled even for authenticated customers', async () => {
  const response = await call('/api/v1/orders', { method: 'POST', body: {}, headers: authHeaders() });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error.code, 'ORDER_CREATION_UNAVAILABLE');
});

test('forgot password does not reveal account existence or claim email delivery', async () => {
  const response = await call('/api/v1/auth/forgot-password', { method: 'POST', body: { email: 'person@example.com' } });
  assert.equal(response.status, 202);
  const body = await response.json();
  assert.equal(body.data.deliveryConfigured, false);
  assert.match(body.data.message, /No password-reset email was sent/);
});

test('invalid reset and verification tokens cannot mutate credentials', async () => {
  const reset = await call('/api/v1/auth/reset-password', { method: 'POST', body: { token: 'x'.repeat(40), password: 'new-secure-passphrase-44' } });
  assert.equal(reset.status, 400);
  const verification = await call('/api/v1/auth/verify-email', { method: 'POST', body: { token: 'x'.repeat(40) } });
  assert.equal(verification.status, 400);
});

test('valid password reset is atomic and invalidates active sessions', async () => {
  const token = 'valid-reset-token-that-is-never-emailed-to-customers';
  db.passwordResetToken.findUnique = async ({ where }) => where.tokenHash === hashOpaqueToken(token) ? { id: 'reset-internal-id', customerId: 'customer-internal-id', consumedAt: null, expiresAt: new Date(Date.now() + 60_000) } : null;
  let consumed = 0;
  let revoked = 0;
  db.passwordResetToken.updateMany = async () => { consumed += 1; return { count: 1 }; };
  db.customerSession.updateMany = async () => { revoked += 1; return { count: 1 }; };
  const response = await call('/api/v1/auth/reset-password', { method: 'POST', body: { token, password: 'replacement-secure-passphrase-55' } });
  assert.equal(response.status, 200);
  assert.match(customerRecord.passwordHash, /^\$argon2id\$/);
  assert.equal(consumed, 1);
  assert.equal(revoked, 1);
  db.passwordResetToken.findUnique = async () => null;
});

test('valid email verification token is consumed and does not create a session', async () => {
  const token = 'valid-verification-token-not-emailed-by-this-app';
  db.emailVerificationToken.findUnique = async ({ where }) => where.tokenHash === hashOpaqueToken(token) ? { id: 'verify-internal-id', customerId: 'customer-internal-id', consumedAt: null, expiresAt: new Date(Date.now() + 60_000) } : null;
  let consumed = 0;
  db.emailVerificationToken.updateMany = async () => { consumed += 1; return { count: 1 }; };
  const response = await call('/api/v1/auth/verify-email', { method: 'POST', body: { token } });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.emailVerified, true);
  assert.equal(Boolean(customerRecord.emailVerifiedAt), true);
  assert.equal(consumed, 1);
  db.emailVerificationToken.findUnique = async () => null;
});

test('unexpected database error response hides internal details', async () => {
  db.product.findMany = async () => { throw new Error('secret SQL connection details'); };
  const response = await call('/api/v1/products');
  db.product.findMany = async () => [];
  assert.equal(response.status, 500);
  const body = await response.text();
  assert.equal(body.includes('secret SQL'), false);
  assert.equal(body.includes('stack'), false);
});

test('unknown API route has a consistent safe response', async () => {
  const response = await call('/api/v1/unknown');
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error.code, 'API_ROUTE_NOT_FOUND');
});

test('Argon2id verification distinguishes matching and incorrect passwords', async () => {
  const encoded = await hashPassword('another-secure-passphrase-33');
  const { verifyPassword } = await import('../../dist-server/utils/security.js');
  assert.equal(await verifyPassword(encoded, 'another-secure-passphrase-33'), true);
  assert.equal(await verifyPassword(encoded, 'incorrect-passphrase'), false);
});
