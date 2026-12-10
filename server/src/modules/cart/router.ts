import { Prisma, type PrismaClient } from '../../generated/prisma/client.js';
import { Router } from 'express';
import { requireAuthentication } from '../../middleware/authenticate.js';
import { parseBody } from '../../middleware/validation.js';
import { cartItemKeySchema, cartItemSchema } from '../auth/schemas.js';
import { HttpError } from '../../utils/httpError.js';
import { productPurchaseReady } from '../products/router.js';

function itemIncludes() { return { product: { include: { images: true } }, variant: true } as const; }

export function isVariantPurchasable(variant: { sku: string | null; verification: string; inventoryVerification: string; availability: string; stockQuantity: number }) {
  return Boolean(variant.sku?.trim()) && variant.verification === 'VERIFIED' && variant.inventoryVerification === 'VERIFIED' && variant.availability === 'AVAILABLE' && Number.isSafeInteger(variant.stockQuantity) && variant.stockQuantity > 0;
}

async function getOrCreateCart(db: PrismaClient, customerId: string) {
  return db.cart.upsert({ where: { customerId }, update: {}, create: { customerId } });
}

async function cartPayload(db: PrismaClient, customerId: string) {
  const cart = await db.cart.findUnique({ where: { customerId }, include: { items: { include: itemIncludes() } } });
  if (!cart) return { lines: [], subtotalInr: '0.00', removedUnavailableItems: 0 };
  const removedIds: string[] = [];
  const lines = cart.items.flatMap((item) => {
    const { product, variant } = item;
    const purchasable = productPurchaseReady(product) && isVariantPurchasable(variant) && item.quantity <= variant.stockQuantity;
    if (!purchasable || !product.currentPriceInr) { removedIds.push(item.id); return []; }
    const lineSubtotal = product.currentPriceInr.mul(item.quantity);
    return [{ productSlug: product.slug, productName: product.name, sku: variant.sku, size: variant.size, quantity: item.quantity, unitPriceInr: product.currentPriceInr.toFixed(2), lineSubtotalInr: lineSubtotal.toFixed(2), image: product.images.filter((image) => image.permission === 'APPROVED').sort((a, b) => a.displayOrder - b.displayOrder)[0]?.imageUrl ?? null }];
  });
  const accurateSubtotal = lines.reduce((sum, line) => sum.plus(line.lineSubtotalInr), new Prisma.Decimal(0));
  if (removedIds.length) await db.cartItem.deleteMany({ where: { id: { in: removedIds }, cartId: cart.id } });
  return { lines, subtotalInr: accurateSubtotal.toFixed(2), removedUnavailableItems: removedIds.length };
}

async function getPurchasableVariant(db: PrismaClient, slug: string, size: number) {
  const product = await db.product.findFirst({ where: { slug, approvalStatus: 'APPROVED', publicationStatus: 'PUBLISHED', collectionVerification: 'VERIFIED', currentPriceVerification: 'VERIFIED', currentPriceInr: { not: null } }, include: { images: true, variants: { where: { size } } } });
  const variant = product?.variants[0];
  if (!product || !variant || !productPurchaseReady(product) || !isVariantPurchasable(variant)) throw new HttpError(409, 'VARIANT_UNAVAILABLE', 'This product variant is not available for purchase');
  return { product, variant };
}

export function cartRouter(db: PrismaClient) {
  const router = Router();
  router.use(requireAuthentication(db));
  router.get('/', async (request, response) => response.json({ data: { cart: await cartPayload(db, request.auth!.customerId) } }));
  router.post('/items', async (request, response) => {
    const input = parseBody(cartItemSchema, request.body);
    const { product, variant } = await getPurchasableVariant(db, input.productSlug, input.size);
    const cart = await getOrCreateCart(db, request.auth!.customerId);
    await db.$transaction(async (transaction) => {
      const where = { cartId_variantId: { cartId: cart.id, variantId: variant.id } };
      const existing = await transaction.cartItem.findUnique({ where });
      const nextQuantity = (existing?.quantity ?? 0) + input.quantity;
      if (nextQuantity > variant.stockQuantity) throw new HttpError(409, 'INSUFFICIENT_STOCK', 'Requested quantity exceeds verified available inventory');
      await transaction.cartItem.upsert({
        where,
        create: {
          quantity: input.quantity,
          cart: { connect: { id: cart.id } },
          product: { connect: { id: product.id } },
          variant: { connect: { productId_id: { productId: product.id, id: variant.id } } },
        },
        update: { quantity: nextQuantity },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    response.status(200).json({ data: { cart: await cartPayload(db, request.auth!.customerId) } });
  });
  router.patch('/items', async (request, response) => {
    const input = parseBody(cartItemSchema, request.body);
    const { product, variant } = await getPurchasableVariant(db, input.productSlug, input.size);
    if (input.quantity > variant.stockQuantity) throw new HttpError(409, 'INSUFFICIENT_STOCK', 'Requested quantity exceeds verified available inventory');
    const cart = await db.cart.findUnique({ where: { customerId: request.auth!.customerId } });
    if (!cart) throw new HttpError(404, 'CART_ITEM_NOT_FOUND', 'Cart item was not found');
    const result = await db.cartItem.updateMany({ where: { cartId: cart.id, variantId: variant.id, productId: product.id }, data: { quantity: input.quantity } });
    if (result.count !== 1) throw new HttpError(404, 'CART_ITEM_NOT_FOUND', 'Cart item was not found');
    response.json({ data: { cart: await cartPayload(db, request.auth!.customerId) } });
  });
  router.delete('/items', async (request, response) => {
    const input = parseBody(cartItemKeySchema, request.body);
    const cart = await db.cart.findUnique({ where: { customerId: request.auth!.customerId } });
    if (cart) {
      const variant = await db.productVariant.findFirst({ where: { product: { slug: input.productSlug }, size: input.size }, select: { id: true } });
      if (variant) await db.cartItem.deleteMany({ where: { cartId: cart.id, variantId: variant.id } });
    }
    response.json({ data: { cart: await cartPayload(db, request.auth!.customerId) } });
  });
  router.delete('/', async (request, response) => {
    const cart = await db.cart.findUnique({ where: { customerId: request.auth!.customerId }, select: { id: true } });
    if (cart) await db.cartItem.deleteMany({ where: { cartId: cart.id } });
    response.status(204).end();
  });
  router.post('/validate', async (request, response) => response.json({ data: { cart: await cartPayload(db, request.auth!.customerId) } }));
  return router;
}
