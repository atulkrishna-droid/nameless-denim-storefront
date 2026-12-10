import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../dist-server/generated/prisma/client.js';

const sourceFile = new URL('../data/migration/source-catalogue.json', import.meta.url);
const categoryMap = new Map([
  ['denim-jeans', 'DENIM_JEANS'],
  ['premium-denim', 'PREMIUM_DENIM'],
  ['plus-size-denim', 'PLUS_SIZE_DENIM'],
]);

export function validateSourceCatalogue(data, { checkFiles = true } = {}) {
  const errors = [];
  if (!data || data.sourceWebsite !== 'https://namelessdenim.in') errors.push('Unexpected or missing source website.');
  if (!Array.isArray(data?.products)) errors.push('Products must be an array.');
  const rows = data?.products ?? [];
  if (data?.sourceShopReportedCount !== rows.length) errors.push(`Source reports ${data?.sourceShopReportedCount}, manifest contains ${rows.length}.`);
  const ids = new Set(); const slugs = new Set();
  for (const product of rows) {
    if (!Number.isInteger(product.sourceProductId) || ids.has(product.sourceProductId)) errors.push(`Duplicate or invalid source product ID: ${product.sourceProductId}`);
    if (!product.slug || slugs.has(product.slug)) errors.push(`Duplicate or missing slug: ${product.slug}`);
    ids.add(product.sourceProductId); slugs.add(product.slug);
    if (!product.canonicalUrl?.startsWith('https://namelessdenim.in/product/')) errors.push(`Invalid product source URL for ${product.slug}`);
    if (product.commercial?.currency !== 'INR') errors.push(`Unexpected currency for ${product.slug}`);
    if (product.commercial?.observedCurrentPriceInr !== null && !/^\d+\.\d{2}$/.test(product.commercial.observedCurrentPriceInr)) errors.push(`Invalid observed price for ${product.slug}`);
    if (!Array.isArray(product.variants) || !Array.isArray(product.images)) errors.push(`Missing variants or images for ${product.slug}`);
    const variantSizes = new Set();
    for (const variant of product.variants ?? []) {
      if (!Number.isInteger(variant.sourceVariantId)) errors.push(`Missing source variation ID for ${product.slug}`);
      if (variant.size !== null && !/^\d+$/.test(String(variant.size))) errors.push(`Invalid size for ${product.slug}`);
      if (variant.size !== null && variantSizes.has(Number(variant.size))) errors.push(`Duplicate size ${variant.size} for ${product.slug}`);
      if (variant.size !== null) variantSizes.add(Number(variant.size));
      if (!['in-stock', 'out-of-stock', 'unknown'].includes(variant.availabilityAtExtraction)) errors.push(`Invalid source inventory observation for ${product.slug}`);
    }
    for (const image of product.images ?? []) {
      if (!/^https:\/\/namelessdenim\.in\//.test(image.originalUrl ?? '')) errors.push(`Invalid image source URL for ${product.slug}`);
      if (image.localPath && checkFiles && !existsSync(new URL(`../${image.localPath}`, import.meta.url))) errors.push(`Missing local asset ${image.localPath}`);
    }
    for (const category of product.categoryAssignments ?? []) if (!categoryMap.has(category.slug)) errors.push(`Unmapped category ${category.slug} on ${product.slug}`);
  }
  return { errors, products: rows.length, uniqueIds: ids.size, uniqueSlugs: slugs.size };
}

function sourceObservedInventory(sourceValue) {
  if (sourceValue === 'in-stock') return 'AVAILABLE';
  if (sourceValue === 'out-of-stock') return 'UNAVAILABLE';
  return null;
}

function sourceKey(productId, url) {
  return createHash('sha256').update(`${productId}\n${url}`).digest('hex');
}

function imageLocalUrl(localPath) {
  if (!localPath) return null;
  return `/${localPath.replace(/^\/+/, '').replace(/^public\//, '')}`;
}

export async function importCatalogue(prisma, data, { dryRun = false, productLimit = null } = {}) {
  const validation = validateSourceCatalogue(data);
  if (validation.errors.length) throw new Error(`Invalid migration manifest:\n${validation.errors.join('\n')}`);
  const products = productLimit === null ? data.products : data.products.slice(0, productLimit);
  const plan = {
    products: products.length,
    variants: products.reduce((sum, row) => sum + row.variants.length, 0),
    images: products.reduce((sum, row) => sum + row.images.filter((image) => image.downloadStatus === 'downloaded').length, 0),
    collectionMemberships: products.reduce((sum, row) => sum + row.categoryAssignments.length, 0),
    relations: products.reduce((sum, row) => sum + row.relatedSourceProductIds.length, 0),
    statuses: { approvalStatus: 'PENDING', publicationStatus: 'DRAFT', collectionVerification: 'PENDING', currentPriceVerification: 'PENDING', descriptionVerification: 'PENDING', inventoryVerification: 'PENDING', imagePermission: 'APPROVED_FOR_PROJECT' },
  };
  if (dryRun) return { dryRun: true, plan, validation };

  const bySourceId = new Map();
  await prisma.$transaction(async (tx) => {
    for (const row of products) {
      const primaryCategory = row.primaryCollectionSlug && categoryMap.has(row.primaryCollectionSlug) ? categoryMap.get(row.primaryCollectionSlug) : 'DENIM_JEANS';
      const existing = await tx.product.findUnique({ where: { sourceProductId: row.sourceProductId } });
      const extractedDescription = row.description.detailShortText || row.description.shortText || row.description.fullDescriptionText || null;
      const observedPrice = row.commercial.observedCurrentPriceInr;
      const common = {
        sourceUrl: row.canonicalUrl,
        sourceStatus: row.sourceProductStatus,
        sourceObservedAt: new Date(row.extractionTimestamp),
        sourceObservedPriceInr: observedPrice,
        sourceObservedRegularPriceInr: row.commercial.observedRegularPriceInr,
        sourceOnSaleAtExtraction: row.commercial.onSaleAtExtraction,
        sourceShortDescriptionHtml: row.description.shortHtml || null,
        sourceDescriptionHtml: row.description.detailShortHtml || row.description.fullDescriptionHtml || null,
      };
      const base = {
        name: row.name,
        slug: row.slug,
        collection: primaryCategory,
        collectionVerification: 'PENDING',
        description: extractedDescription,
        descriptionVerification: 'PENDING',
        fits: Array.isArray(row.fitCandidates) ? row.fitCandidates.map((fit) => fit.toUpperCase().replaceAll('-', '_')) : [],
        fitVerification: 'PENDING',
        currentPriceInr: null,
        currentPriceVerification: 'PENDING',
        originalPriceInr: null,
        originalPriceVerification: 'PENDING',
        approvalStatus: 'PENDING',
        publicationStatus: 'DRAFT',
        sourceProductId: row.sourceProductId,
        ...common,
      };
      let product;
      if (!existing) {
        product = await tx.product.create({ data: base });
      } else if (existing.approvalStatus === 'PENDING' && existing.publicationStatus === 'DRAFT') {
        product = await tx.product.update({ where: { id: existing.id }, data: base });
      } else {
        // Refresh provenance only; an owner-approved product record is never replaced by the source import.
        product = await tx.product.update({ where: { id: existing.id }, data: common });
      }
      bySourceId.set(row.sourceProductId, product.id);

      for (const assignment of row.categoryAssignments) {
        const collection = categoryMap.get(assignment.slug);
        await tx.productCollection.upsert({
          where: { productId_collection: { productId: product.id, collection } },
          create: { productId: product.id, collection, sourceCategoryId: assignment.sourceCategoryId },
          update: { sourceCategoryId: assignment.sourceCategoryId },
        });
      }

      for (const variant of row.variants) {
        if (!Number.isInteger(Number(variant.size))) continue;
        const observedUnitPrice = variant.observedPriceInr === null || variant.observedPriceInr === undefined ? observedPrice : Number(variant.observedPriceInr).toFixed(2);
        const sourceData = {
          sourceVariantId: variant.sourceVariantId,
          sourceSku: variant.sku,
          sourceAvailability: sourceObservedInventory(variant.availabilityAtExtraction),
          sourceObservedPriceInr: observedUnitPrice,
          sourceObservedAt: new Date(row.extractionTimestamp),
        };
        const currentVariant = await tx.productVariant.findUnique({ where: { sourceVariantId: variant.sourceVariantId } });
        if (!currentVariant) {
          await tx.productVariant.create({ data: { productId: product.id, size: Number(variant.size), sku: null, verification: 'PENDING', inventoryVerification: 'PENDING', availability: 'UNKNOWN', stockQuantity: 0, ...sourceData } });
        } else if (currentVariant.verification === 'PENDING' && currentVariant.inventoryVerification === 'PENDING') {
          await tx.productVariant.update({ where: { id: currentVariant.id }, data: { size: Number(variant.size), ...sourceData } });
        } else {
          await tx.productVariant.update({ where: { id: currentVariant.id }, data: sourceData });
        }
      }

      for (let index = 0; index < row.images.length; index += 1) {
        const image = row.images[index];
        if (image.downloadStatus !== 'downloaded' || !image.localPath) continue;
        const key = sourceKey(row.sourceProductId, image.originalUrl);
        const imageUrl = imageLocalUrl(image.localPath);
        const altText = image.sourceAltText?.trim() || `${row.name} — product image ${index + 1}; source alt text not provided`;
        const sourceData = {
          sourceImageId: image.sourceImageId ?? null,
          sourceKey: key,
          sourceUrl: image.originalUrl,
          sourceAltText: image.sourceAltText || null,
          sourceSha256: image.sha256 || null,
          sourceMimeType: image.actualMimeType || null,
          width: image.width ?? null,
          height: image.height ?? null,
        };
        const currentImage = await tx.productImage.findUnique({ where: { sourceKey: key } });
        if (!currentImage) {
          await tx.productImage.create({ data: { productId: product.id, imageUrl, altText, permission: 'APPROVED', displayOrder: index, ...sourceData } });
        } else if (currentImage.permission === 'PENDING') {
          await tx.productImage.update({ where: { id: currentImage.id }, data: { imageUrl, altText, permission: 'APPROVED', displayOrder: index, ...sourceData } });
        } else {
          await tx.productImage.update({ where: { id: currentImage.id }, data: sourceData });
        }
      }
    }

    for (const row of products) {
      const sourceProduct = bySourceId.get(row.sourceProductId);
      for (const relatedSourceId of row.relatedSourceProductIds) {
        const relatedProduct = bySourceId.get(relatedSourceId) ?? (await tx.product.findUnique({ where: { sourceProductId: relatedSourceId }, select: { id: true } }))?.id;
        if (!relatedProduct || relatedProduct === sourceProduct) continue;
        await tx.productRelated.upsert({
          where: { productId_relatedProductId: { productId: sourceProduct, relatedProductId: relatedProduct } },
          create: { productId: sourceProduct, relatedProductId: relatedProduct },
          update: {},
        });
      }
    }
  }, { maxWait: 10_000, timeout: 120_000 });
  return { dryRun: false, imported: plan, validation };
}

function assertDevelopmentDatabase(raw) {
  let url;
  try { url = new URL(raw); } catch { throw new Error('DATABASE_URL is invalid.'); }
  const database = url.pathname.replace(/^\//, '').split('?')[0];
  if (!['127.0.0.1', 'localhost', '::1'].includes(url.hostname) || database !== 'nameless_dev') {
    throw new Error('Refusing catalogue import: DATABASE_URL must target the local nameless_dev database.');
  }
  return database;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  if ([...args].some((arg) => arg !== '--dry-run')) throw new Error('Supported option: --dry-run');
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error('DATABASE_URL is required. No database import was run.');
  console.log(`Target: local ${assertDevelopmentDatabase(raw)}${dryRun ? ' (dry run)' : ''}`);
  const data = JSON.parse(await readFile(sourceFile, 'utf8'));
  const validation = validateSourceCatalogue(data);
  if (validation.errors.length) throw new Error(`Invalid migration manifest:\n${validation.errors.join('\n')}`);
  if (dryRun) {
    console.log(JSON.stringify(await importCatalogue(null, data, { dryRun: true }), null, 2));
  } else {
    const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: raw, max: 4, connectionTimeoutMillis: 5000 }) });
    try { console.log(JSON.stringify(await importCatalogue(prisma, data), null, 2)); }
    finally { await prisma.$disconnect(); }
  }
}
