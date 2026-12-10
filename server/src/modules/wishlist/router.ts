import { Router } from 'express';
import type { PrismaClient } from '../../generated/prisma/client.js';
import { requireAuthentication } from '../../middleware/authenticate.js';
import { parseBody } from '../../middleware/validation.js';
import { wishlistItemSchema } from '../auth/schemas.js';
import { HttpError } from '../../utils/httpError.js';

export function wishlistRouter(db: PrismaClient) {
  const router = Router();
  router.use(requireAuthentication(db));
  router.get('/', async (request, response) => {
    const wishlist = await db.wishlist.findUnique({ where: { customerId: request.auth!.customerId }, include: { items: { where: { product: { approvalStatus: 'APPROVED', publicationStatus: 'PUBLISHED' } }, include: { product: { select: { name: true, slug: true, currentPriceInr: true, currentPriceVerification: true, images: { where: { permission: 'APPROVED' }, orderBy: { displayOrder: 'asc' }, take: 1, select: { imageUrl: true, altText: true } } } } } } } });
    const products = (wishlist?.items ?? []).map(({ product }) => ({ name: product.name, slug: product.slug, currentPriceInr: product.currentPriceVerification === 'VERIFIED' ? product.currentPriceInr?.toFixed(2) ?? null : null, image: product.images[0] ? { url: product.images[0].imageUrl, alt: product.images[0].altText } : null }));
    response.json({ data: { products } });
  });
  router.post('/items', async (request, response) => {
    const input = parseBody(wishlistItemSchema, request.body);
    const product = await db.product.findFirst({ where: { slug: input.productSlug, approvalStatus: 'APPROVED', publicationStatus: 'PUBLISHED' }, select: { id: true } });
    if (!product) throw new HttpError(404, 'PRODUCT_NOT_FOUND', 'Product was not found');
    const wishlist = await db.wishlist.upsert({ where: { customerId: request.auth!.customerId }, update: {}, create: { customerId: request.auth!.customerId } });
    await db.wishlistItem.upsert({
      where: { wishlistId_productId: { wishlistId: wishlist.id, productId: product.id } },
      create: { wishlist: { connect: { id: wishlist.id } }, product: { connect: { id: product.id } } },
      update: {},
    });
    response.status(200).json({ data: { saved: true } });
  });
  router.delete('/items', async (request, response) => {
    const input = parseBody(wishlistItemSchema, request.body);
    const wishlist = await db.wishlist.findUnique({ where: { customerId: request.auth!.customerId }, select: { id: true } });
    if (wishlist) await db.wishlistItem.deleteMany({ where: { wishlistId: wishlist.id, product: { slug: input.productSlug } } });
    response.status(204).end();
  });
  return router;
}
