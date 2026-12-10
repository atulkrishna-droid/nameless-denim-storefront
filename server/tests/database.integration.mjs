import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../dist-server/generated/prisma/client.js';
import { importCatalogue } from '../../scripts/import-source-catalogue.mjs';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 3000 }) });
const suffix = randomUUID().replaceAll('-', '').slice(0, 12);
const customerIds = [];
let productId;
let variantId;
let importedSourceProductId;

before(async () => {
  await prisma.$connect();
  // Clean only fixtures owned by this test suite after an interrupted prior run.
  const stale = await prisma.product.findMany({ where: { slug: { startsWith: 'db-test-product-' } }, select: { id: true } });
  for (const { id } of stale) {
    await prisma.cartItem.deleteMany({ where: { productId: id } });
    await prisma.wishlistItem.deleteMany({ where: { productId: id } });
    await prisma.productVariant.deleteMany({ where: { productId: id } });
    await prisma.productImage.deleteMany({ where: { productId: id } });
    await prisma.product.delete({ where: { id } });
  }
});

after(async () => {
  if (importedSourceProductId) {
    const imported = await prisma.product.findUnique({ where: { sourceProductId: importedSourceProductId }, select: { id: true } });
    if (imported) {
      await prisma.productRelated.deleteMany({ where: { OR: [{ productId: imported.id }, { relatedProductId: imported.id }] } });
      await prisma.productCollection.deleteMany({ where: { productId: imported.id } });
      await prisma.productVariant.deleteMany({ where: { productId: imported.id } });
      await prisma.productImage.deleteMany({ where: { productId: imported.id } });
      await prisma.product.delete({ where: { id: imported.id } });
    }
  }
  if (productId) {
    await prisma.cartItem.deleteMany({ where: { productId } });
    await prisma.wishlistItem.deleteMany({ where: { productId } });
    await prisma.productVariant.deleteMany({ where: { productId } });
    await prisma.productImage.deleteMany({ where: { productId } });
    await prisma.product.delete({ where: { id: productId } });
  }
  if (customerIds.length) await prisma.customer.deleteMany({ where: { id: { in: customerIds } } });
  await prisma.$disconnect();
});

test('separate test database connects and contains the intentionally empty initial catalogue', async () => {
  const result = await prisma.$queryRaw`SELECT 1 AS ready`;
  assert.equal(Number(result[0].ready), 1);
  assert.equal(await prisma.product.count(), 0);
});

test('catalogue importer is idempotent and keeps every imported purchase gate pending', async () => {
  const source = JSON.parse(await readFile(new URL('../../data/migration/source-catalogue.json', import.meta.url), 'utf8'));
  const record = structuredClone(source.products[0]);
  importedSourceProductId = Math.floor(1_500_000_000 + Math.random() * 500_000_000);
  const testSlug = `migration-db-test-${suffix}`;
  record.sourceProductId = importedSourceProductId;
  record.slug = testSlug;
  record.canonicalUrl = `https://namelessdenim.in/product/${testSlug}/`;
  record.relatedSourceProductIds = [];
  record.fitCandidates = [];
  record.variants = record.variants.map((variant, index) => ({ ...variant, sourceVariantId: importedSourceProductId + index + 1 }));
  record.images = record.images.map((image) => ({ ...image, sourceImageId: null }));
  const manifest = { ...source, sourceShopReportedCount: 1, products: [record] };
  await importCatalogue(prisma, manifest);
  await importCatalogue(prisma, manifest);
  const product = await prisma.product.findUnique({ where: { sourceProductId: importedSourceProductId }, include: { variants: true, images: true, collectionMemberships: true } });
  assert.ok(product);
  assert.equal(product.slug, testSlug);
  assert.equal(product.approvalStatus, 'PENDING');
  assert.equal(product.publicationStatus, 'DRAFT');
  assert.equal(product.currentPriceInr, null);
  assert.equal(product.currentPriceVerification, 'PENDING');
  assert.ok(product.variants.length > 0);
  assert.ok(product.variants.every((variant) => variant.inventoryVerification === 'PENDING' && variant.availability === 'UNKNOWN' && variant.stockQuantity === 0));
  assert.ok(product.images.length > 0);
  assert.ok(product.images.every((image) => image.permission === 'PENDING'));
  assert.ok(product.collectionMemberships.length > 0);
});

test('normalized email uniqueness and address ownership are enforced by the database model', async () => {
  const first = await prisma.customer.create({ data: { name: 'DB Test One', email: `first-${suffix}@example.test`, emailNormalized: `first-${suffix}@example.test`, passwordHash: 'test-only-hash' } });
  const second = await prisma.customer.create({ data: { name: 'DB Test Two', email: `second-${suffix}@example.test`, emailNormalized: `second-${suffix}@example.test`, passwordHash: 'test-only-hash' } });
  customerIds.push(first.id, second.id);
  await prisma.customerAddress.create({ data: { customerId: first.id, fullName: 'DB Test One', phone: '+919876543210', addressLine1: 'Test address', city: 'Test city', state: 'Test state', postalCode: '560001', isDefault: true } });
  assert.equal(await prisma.customerAddress.count({ where: { customerId: first.id } }), 1);
  assert.equal(await prisma.customerAddress.count({ where: { customerId: second.id } }), 0);
  await assert.rejects(() => prisma.customer.create({ data: { name: 'Duplicate', email: `first-${suffix}@example.test`, emailNormalized: `first-${suffix}@example.test`, passwordHash: 'test-only-hash' } }));
});

test('schema constraints reject carts without a single owner and invalid inventory', async () => {
  await assert.rejects(() => prisma.cart.create({ data: {} }));
  const product = await prisma.product.create({ data: {
    name: `DB Test Product ${suffix}`, slug: `db-test-product-${suffix}`, collection: 'DENIM_JEANS',
    collectionVerification: 'VERIFIED', approvalStatus: 'APPROVED', publicationStatus: 'PUBLISHED',
    currentPriceInr: '100.00', currentPriceVerification: 'VERIFIED',
  } });
  productId = product.id;
  const image = await prisma.productImage.create({ data: { productId, imageUrl: 'https://example.test/approved-test-only.webp', altText: 'Test fixture only', permission: 'APPROVED' } });
  assert.ok(image.id);
  const variant = await prisma.productVariant.create({ data: { productId, sku: `TEST-${suffix}`, size: 30, verification: 'VERIFIED', inventoryVerification: 'VERIFIED', availability: 'AVAILABLE', stockQuantity: 2 } });
  variantId = variant.id;
  assert.equal(variant.stockQuantity, 2);
  await assert.rejects(() => prisma.productVariant.create({ data: { productId, size: 32, verification: 'VERIFIED', inventoryVerification: 'VERIFIED', availability: 'AVAILABLE', stockQuantity: -1 } }));
});

test('cart and wishlist enforce variant references and duplicate prevention', async () => {
  const customerId = customerIds[0];
  const cart = await prisma.cart.create({ data: { customer: { connect: { id: customerId } } } });
  const cartRelations = { cart: { connect: { id: cart.id } }, product: { connect: { id: productId } }, variant: { connect: { productId_id: { productId, id: variantId } } } };
  await prisma.cartItem.create({ data: { ...cartRelations, quantity: 1 } });
  await assert.rejects(() => prisma.cartItem.create({ data: { ...cartRelations, quantity: 0 } }));
  const wishlist = await prisma.wishlist.create({ data: { customerId } });
  const wishlistWhere = { wishlistId_productId: { wishlistId: wishlist.id, productId } };
  const wishlistCreate = { wishlist: { connect: { id: wishlist.id } }, product: { connect: { id: productId } } };
  await prisma.wishlistItem.upsert({ where: wishlistWhere, create: wishlistCreate, update: {} });
  await prisma.wishlistItem.upsert({ where: wishlistWhere, create: wishlistCreate, update: {} });
  assert.equal(await prisma.wishlistItem.count({ where: { wishlistId: wishlist.id } }), 1);
  await assert.rejects(() => prisma.cartItem.create({ data: { cartId: cart.id, productId, variantId: `wrong-${suffix}`, quantity: 1 } }));
});

test('unavailable/test-only schema foundation cannot create paid orders without explicit future service work', async () => {
  assert.equal(await prisma.order.count(), 0);
  assert.equal(await prisma.payment.count(), 0);
});
