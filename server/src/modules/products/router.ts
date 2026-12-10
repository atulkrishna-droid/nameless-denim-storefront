import { Router } from 'express';
import type { Prisma, PrismaClient } from '../../generated/prisma/client.js';
import { HttpError } from '../../utils/httpError.js';

const publicProductWhere: Prisma.ProductWhereInput = {
  approvalStatus: 'APPROVED', publicationStatus: 'PUBLISHED', collectionVerification: 'VERIFIED',
  currentPriceVerification: 'VERIFIED', currentPriceInr: { not: null },
};

export function productPurchaseReady(product: {
  approvalStatus: string; publicationStatus: string; collectionVerification: string;
  currentPriceVerification: string; currentPriceInr: unknown; images: Array<{ permission: string }>;
}) {
  return product.approvalStatus === 'APPROVED' && product.publicationStatus === 'PUBLISHED'
    && product.collectionVerification === 'VERIFIED' && product.currentPriceVerification === 'VERIFIED'
    && product.currentPriceInr !== null && Number.isFinite(Number(product.currentPriceInr)) && Number(product.currentPriceInr) >= 0
    && product.images.some((image) => image.permission === 'APPROVED');
}

function publicProduct(product: {
  name: string; slug: string; collection: string; collectionMemberships?: Array<{ collection: string }>; description: string | null; descriptionVerification: string;
  fits: string[]; fitVerification: string; colour: string | null; colourVerification: string; wash: string | null; washVerification: string;
  currentPriceInr: { toFixed: (places: number) => string } | null; currentPriceVerification: string;
  originalPriceInr: { toFixed: (places: number) => string } | null; originalPriceVerification: string;
  fabric: string | null; fabricVerification: string; composition: string | null; compositionVerification: string;
  careInstructions: string | null; careVerification: string; sizeGuide: unknown; sizeGuideVerification: string;
  newArrivalDate: Date | null; newArrivalDateVerification: string;
  variants: Array<{ sku: string | null; size: number; verification: string; inventoryVerification: string; availability: string; stockQuantity: number }>;
  images: Array<{ imageUrl: string; altText: string; permission: string; displayOrder: number }>;
}) {
  return {
    id: product.slug, name: product.name, slug: product.slug, collection: product.collection.toLocaleLowerCase().replaceAll('_', '-'),
    collections: (product.collectionMemberships ?? []).map((entry) => entry.collection.toLocaleLowerCase().replaceAll('_', '-')),
    description: product.descriptionVerification === 'VERIFIED' ? product.description : null,
    fits: product.fitVerification === 'VERIFIED' ? product.fits.map((fit) => fit.toLocaleLowerCase().replaceAll('_', '-')) : [],
    colour: product.colourVerification === 'VERIFIED' ? product.colour : null,
    wash: product.washVerification === 'VERIFIED' ? product.wash : null,
    currentPriceInr: product.currentPriceVerification === 'VERIFIED' ? product.currentPriceInr?.toFixed(2) ?? null : null,
    originalPriceInr: product.originalPriceVerification === 'VERIFIED' ? product.originalPriceInr?.toFixed(2) ?? null : null,
    fabric: product.fabricVerification === 'VERIFIED' ? product.fabric : null,
    composition: product.compositionVerification === 'VERIFIED' ? product.composition : null,
    careInstructions: product.careVerification === 'VERIFIED' ? product.careInstructions : null,
    sizeGuide: product.sizeGuideVerification === 'VERIFIED' ? product.sizeGuide : null,
    newArrivalDate: product.newArrivalDateVerification === 'VERIFIED' ? product.newArrivalDate?.toISOString().slice(0, 10) ?? null : null,
    purchasable: productPurchaseReady({ ...product, approvalStatus: 'APPROVED', publicationStatus: 'PUBLISHED', collectionVerification: 'VERIFIED' }),
    variants: product.variants.filter((variant) => variant.verification === 'VERIFIED').map((variant) => ({ size: variant.size, sku: variant.sku, availability: variant.inventoryVerification === 'VERIFIED' ? variant.availability : 'UNKNOWN' })),
    images: product.images.filter((image) => image.permission === 'APPROVED').sort((a, b) => a.displayOrder - b.displayOrder).map(({ imageUrl, altText }) => ({ url: imageUrl, alt: altText })),
  };
}

export function productsRouter(db: PrismaClient, runtimeEnvironment = process.env.NODE_ENV) {
  const router = Router();
  router.get('/', async (_request, response) => {
    const products = await db.product.findMany({ where: publicProductWhere, include: { variants: true, images: true, collectionMemberships: true }, orderBy: { createdAt: 'desc' } });
    response.json({ data: { products: products.map(publicProduct) } });
  });
  router.get('/:slug', async (request, response) => {
    const product = await db.product.findFirst({ where: { ...publicProductWhere, slug: request.params.slug }, include: { variants: true, images: true, collectionMemberships: true } });
    if (!product) { response.status(404).json({ error: { code: 'PRODUCT_NOT_FOUND', message: 'Product was not found' } }); return; }
    response.json({ data: { product: publicProduct(product) } });
  });
  router.get('/import-preview/all', async (request, response) => {
    if (runtimeEnvironment === 'production') throw new HttpError(404, 'PRODUCT_NOT_FOUND', 'Product was not found');
    const collectionSlug = typeof request.query.collection === 'string' ? request.query.collection : null;
    const collectionMap: Record<string, string> = { 'denim-jeans': 'DENIM_JEANS', 'premium-denim': 'PREMIUM_DENIM', 'plus-size-denim': 'PLUS_SIZE_DENIM' };
    if (collectionSlug && !collectionMap[collectionSlug]) throw new HttpError(400, 'INVALID_COLLECTION', 'Collection is not recognized');
    const products = await db.product.findMany({
      where: {
        sourceProductId: { not: null },
        approvalStatus: 'PENDING',
        publicationStatus: 'DRAFT',
        ...(collectionSlug ? { collectionMemberships: { some: { collection: collectionMap[collectionSlug] as 'DENIM_JEANS' | 'PREMIUM_DENIM' | 'PLUS_SIZE_DENIM' } } } : {}),
      },
      include: { variants: true, images: true, collectionMemberships: true, relatedAsSource: { include: { relatedProduct: { select: { slug: true } } } } },
      orderBy: { name: 'asc' },
    });
    response.json({ data: { products: products.map((product) => ({
      id: `source-${product.sourceProductId}`,
      name: product.name,
      slug: product.slug,
      collection: product.collection.toLocaleLowerCase().replaceAll('_', '-'),
      collections: product.collectionMemberships.map((entry) => entry.collection.toLocaleLowerCase().replaceAll('_', '-')),
      approval: product.approvalStatus.toLocaleLowerCase(),
      sourceImported: true,
      sourceObservedAt: product.sourceObservedAt?.toISOString() ?? null,
      sourceUrl: product.sourceUrl,
      collectionVerification: product.collectionVerification.toLocaleLowerCase(),
      description: product.description,
      descriptionVerification: product.descriptionVerification.toLocaleLowerCase(),
      fits: product.fits.map((fit) => fit.toLocaleLowerCase().replaceAll('_', '-')),
      fitCandidates: product.fits.map((fit) => fit.toLocaleLowerCase().replaceAll('_', '-')),
      fitVerification: product.fitVerification.toLocaleLowerCase(),
      colour: product.colour,
      colourVerification: product.colourVerification.toLocaleLowerCase(),
      wash: product.wash,
      washVerification: product.washVerification.toLocaleLowerCase(),
      currentPriceInr: product.sourceObservedPriceInr?.toFixed(2) ?? null,
      currentPriceVerification: 'pending',
      originalPriceInr: null,
      originalPriceVerification: 'pending',
      sourceObservedRegularPriceInr: product.sourceObservedRegularPriceInr?.toFixed(2) ?? null,
      fabric: product.fabric,
      fabricVerification: product.fabricVerification.toLocaleLowerCase(),
      composition: product.composition,
      compositionVerification: product.compositionVerification.toLocaleLowerCase(),
      careInstructions: product.careInstructions,
      careVerification: product.careVerification.toLocaleLowerCase(),
      sizeGuide: product.sizeGuide,
      sizeGuideVerification: product.sizeGuideVerification.toLocaleLowerCase(),
      newArrivalDate: product.newArrivalDate?.toISOString().slice(0, 10) ?? null,
      newArrivalDateVerification: product.newArrivalDateVerification.toLocaleLowerCase(),
      purchasable: false,
      variants: product.variants.map((variant) => ({ size: variant.size, sku: variant.sourceSku, verification: 'pending', availability: 'UNKNOWN', sourceAvailabilityAtExtraction: variant.sourceAvailability === 'AVAILABLE' ? 'in-stock' : variant.sourceAvailability === 'UNAVAILABLE' ? 'out-of-stock' : 'unknown', sourceObservedAt: variant.sourceObservedAt?.toISOString() ?? null })),
      images: product.images.sort((a, b) => a.displayOrder - b.displayOrder).map((image) => ({ url: image.imageUrl, alt: image.altText, permission: image.permission.toLocaleLowerCase(), sourceUrl: image.sourceUrl, sourceSha256: image.sourceSha256, width: image.width, height: image.height, sourceMimeType: image.sourceMimeType })),
      relatedSlugs: product.relatedAsSource.map((entry) => entry.relatedProduct.slug),
    })) } });
  });
  return router;
}
