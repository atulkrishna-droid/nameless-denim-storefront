import type { CollectionSlug, FitAttribute, Product, ProductFilters, ProductSort } from '../types';
import { productApi } from './apiClient';
import { sourceCatalogueProducts } from '../data/sourceCatalogue';

export const emptyFilters: ProductFilters = {
  size: null,
  minPrice: null,
  maxPrice: null,
  fits: [],
  colours: [],
  availability: 'all',
};

/** Product information for the local migration preview comes from the development-only API. */
export async function getProducts(): Promise<Product[]> {
  const results = await Promise.allSettled([
    productApi.list(),
    ...(import.meta.env?.DEV ? [productApi.importPreview()] : []),
  ]);
  const approvedResponse = results[0].status === 'fulfilled' ? results[0].value : null;
  const importedResponse = import.meta.env?.DEV && results[1]?.status === 'fulfilled' ? results[1].value : null;
  const imported = importedResponse?.data.products.map((item): Product => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    approval: item.approval === 'approved' ? 'approved' : 'pending',
    collection: item.collection as CollectionSlug,
    collections: item.collections as CollectionSlug[],
    sourceImported: item.sourceImported,
    sourceObservedAt: item.sourceObservedAt,
    sourceUrl: item.sourceUrl,
    relatedSlugs: item.relatedSlugs,
    collectionVerification: toVerification(item.collectionVerification),
    fits: (item.fitCandidates ?? item.fits).filter(isFitAttribute),
    fitVerification: toVerification(item.fitVerification),
    currentPriceInr: parsePrice(item.currentPriceInr),
    currentPriceVerification: toVerification(item.currentPriceVerification),
    originalPriceInr: parsePrice(item.originalPriceInr),
    originalPriceVerification: toVerification(item.originalPriceVerification),
    description: item.description,
    descriptionVerification: toVerification(item.descriptionVerification),
    colour: item.colour,
    wash: item.wash,
    colourVerification: toVerification(item.colourVerification),
    washVerification: toVerification(item.washVerification),
    images: item.images.map((image) => ({ src: image.url, alt: image.alt, permission: image.permission === 'denied' ? 'denied' : 'approved', sourceUrl: image.sourceUrl, sourceSha256: image.sourceSha256, sourceMimeType: image.sourceMimeType, width: image.width, height: image.height })),
    variants: item.variants.map((variant) => ({ size: variant.size, sku: variant.sku, stock: 'unknown', verification: toVerification(variant.verification), sourceAvailabilityAtExtraction: variant.sourceAvailabilityAtExtraction, sourceObservedAt: variant.sourceObservedAt })),
    fabric: item.fabric,
    composition: item.composition,
    fabricVerification: toVerification(item.fabricVerification),
    compositionVerification: toVerification(item.compositionVerification),
    careInstructions: item.careInstructions,
    careVerification: toVerification(item.careVerification),
    sizeGuide: null,
    newArrivalDate: item.newArrivalDate,
    newArrivalDateVerification: toVerification(item.newArrivalDateVerification),
    presentation: { isDemoData: false, sourceType: 'nameless-official', sourceUrl: item.sourceUrl, lastVerifiedAt: item.sourceObservedAt, imageSource: 'official-nameless-product', imageApprovalStatus: 'owner-authorized-for-project', presentationMode: 'source-snapshot' },
  })).filter((product) => product.sourceImported || isPublishableProduct(product)) ?? [];
  const approved = approvedResponse?.data.products.map((item): Product => ({
    id: item.id || item.slug,
    name: item.name,
    slug: item.slug,
    approval: 'approved',
    collection: item.collection as CollectionSlug,
    collections: item.collections as CollectionSlug[],
    sourceImported: false,
    collectionVerification: 'verified',
    fits: item.fits.filter(isFitAttribute),
    fitVerification: item.fits.length ? 'verified' : 'unavailable',
    currentPriceInr: parsePrice(item.currentPriceInr),
    currentPriceVerification: item.currentPriceInr ? 'verified' : 'unavailable',
    originalPriceInr: parsePrice(item.originalPriceInr),
    originalPriceVerification: item.originalPriceInr ? 'verified' : 'unavailable',
    description: item.description,
    descriptionVerification: item.description ? 'verified' : 'unavailable',
    colour: item.colour,
    wash: item.wash,
    colourVerification: item.colour ? 'verified' : 'unavailable',
    washVerification: item.wash ? 'verified' : 'unavailable',
    images: item.images.map((image) => ({ src: image.url, alt: image.alt, permission: 'approved' })),
    variants: item.variants.map((variant) => ({ size: variant.size, sku: variant.sku, stock: variant.availability === 'AVAILABLE' ? 'in-stock' : variant.availability === 'UNAVAILABLE' ? 'out-of-stock' : 'unknown', verification: 'verified' })),
    fabric: item.fabric,
    composition: item.composition,
    fabricVerification: item.fabric ? 'verified' : 'unavailable',
    compositionVerification: item.composition ? 'verified' : 'unavailable',
    careInstructions: item.careInstructions,
    careVerification: item.careInstructions ? 'verified' : 'unavailable',
    sizeGuide: null,
    newArrivalDate: item.newArrivalDate,
    newArrivalDateVerification: item.newArrivalDate ? 'verified' : 'unavailable',
  })).filter(isPublishableProduct) ?? [];
  // Production stays API-first. Local source snapshots are a deliberate development
  // presentation fallback only, and never replace a non-empty approved API result.
  if (!import.meta.env?.DEV) return approved;
  const approvedSlugs = new Set(approved.map((product) => product.slug));
  // The local source snapshot only fills gaps; the approved API catalogue remains first.
  const source = sourceCatalogueProducts.map((fallback) => imported.find((item) => item.slug === fallback.slug) ?? fallback);
  return [...approved, ...source.filter((product) => !approvedSlugs.has(product.slug))];
}

function toVerification(value: string): 'verified' | 'pending' | 'unavailable' {
  if (value.toLowerCase() === 'verified') return 'verified';
  if (value.toLowerCase() === 'unavailable') return 'unavailable';
  return 'pending';
}

function parsePrice(value: string | null): number | null {
  if (value === null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function isFitAttribute(value: string): value is FitAttribute {
  return ['baggy', 'barrel', 'bootcut', 'cargo', 'carpenter', 'loose', 'relaxed', 'regular', 'straight', 'utility', 'wide-leg'].includes(value);
}

export function isPublishableProduct(product: Product): boolean {
  return product.approval === 'approved'
    && Boolean(product.id && product.name.trim() && product.slug.trim())
    && product.collectionVerification === 'verified'
    && product.currentPriceVerification === 'verified'
    && typeof product.currentPriceInr === 'number'
    && Number.isFinite(product.currentPriceInr)
    && product.currentPriceInr >= 0;
}

export function searchProducts(products: Product[], query: string): Product[] {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return products;
  return products.filter((product) => {
    const verifiedDescription = product.descriptionVerification === 'verified' || product.sourceImported ? product.description : '';
    const verifiedFits = product.fitVerification === 'verified' || product.sourceImported ? product.fits.join(' ') : '';
    const verifiedColour = product.colourVerification === 'verified' ? product.colour ?? '' : '';
    const verifiedWash = product.washVerification === 'verified' ? product.wash ?? '' : '';
    return `${product.name} ${verifiedDescription ?? ''} ${verifiedFits} ${verifiedColour} ${verifiedWash}`.toLocaleLowerCase().includes(normalized);
  });
}

export function filterProducts(products: Product[], filters: ProductFilters): Product[] {
  return products.filter((product) => {
    const variants = product.variants.filter((variant) => variant.verification === 'verified');
    if (filters.size !== null && !(product.sourceImported ? product.variants.some((variant) => variant.size === filters.size) : variants.some((variant) => variant.size === filters.size && variant.stock === 'in-stock'))) return false;
    if (filters.minPrice !== null && (product.currentPriceInr === null || product.currentPriceInr < filters.minPrice)) return false;
    if (filters.maxPrice !== null && (product.currentPriceInr === null || product.currentPriceInr > filters.maxPrice)) return false;
    if (filters.fits.length && !filters.fits.some((fit) => product.fits.includes(fit) && (product.fitVerification === 'verified' || product.sourceImported))) return false;
    if (filters.colours.length) {
      const colour = product.colourVerification === 'verified' ? product.colour : null;
      if (!colour || !filters.colours.includes(colour)) return false;
    }
    if (filters.availability !== 'all') {
      const inStock = variants.some((variant) => variant.stock === 'in-stock');
      const outOfStock = variants.length > 0 && variants.every((variant) => variant.stock === 'out-of-stock');
      if (filters.availability === 'in-stock' && !inStock) return false;
      if (filters.availability === 'out-of-stock' && !outOfStock) return false;
    }
    return true;
  });
}

export function sortProducts(products: Product[], sort: ProductSort): Product[] {
  const sorted = [...products];
  switch (sort) {
    case 'price-ascending': return sorted.sort((a, b) => (a.currentPriceInr ?? Infinity) - (b.currentPriceInr ?? Infinity));
    case 'price-descending': return sorted.sort((a, b) => (b.currentPriceInr ?? -Infinity) - (a.currentPriceInr ?? -Infinity));
    case 'name-ascending': return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'newest': return sorted.sort((a, b) => {
      const aDate = a.newArrivalDateVerification === 'verified' && a.newArrivalDate ? Date.parse(a.newArrivalDate) : 0;
      const bDate = b.newArrivalDateVerification === 'verified' && b.newArrivalDate ? Date.parse(b.newArrivalDate) : 0;
      return bDate - aDate;
    });
    default: return sorted;
  }
}

export function applyCatalogueQuery(products: Product[], collection: CollectionSlug | null, fit: string | null): Product[] {
  return getCollectionProducts(products, collection).filter((product) => !fit || product.fits.includes(fit as FitAttribute));
}

export function getCollectionProducts(products: Product[], collection: CollectionSlug | null): Product[] {
  return collection ? products.filter((product) => product.collections?.includes(collection) || product.collection === collection) : products;
}

export function getAvailableSizes(product: Product): number[] {
  return [...new Set(product.variants
    .filter((variant) => variant.verification === 'verified' && variant.stock === 'in-stock')
    .map((variant) => variant.size))].sort((a, b) => a - b);
}

export function getVerifiedFits(products: Product[]): FitAttribute[] {
  return [...new Set(products.flatMap((product) => product.fitVerification === 'verified' ? product.fits : []))].sort();
}

export function getCatalogueFitOptions(products: Product[]): FitAttribute[] {
  return [...new Set(products.flatMap((product) => product.fitVerification === 'verified' || product.sourceImported ? product.fits : []))].sort();
}

export function getVerifiedColours(products: Product[]): string[] {
  return [...new Set(products.flatMap((product) => product.colourVerification === 'verified' && product.colour ? [product.colour] : []))].sort();
}

export function getVerifiedSizes(products: Product[]): number[] {
  return [...new Set(products.flatMap(getAvailableSizes))].sort((a, b) => a - b);
}

export function getCatalogueSizes(products: Product[]): number[] {
  return [...new Set(products.flatMap((product) => product.sourceImported ? product.variants.map((variant) => variant.size) : getAvailableSizes(product)))].sort((a, b) => a - b);
}

export function getPriceBounds(products: Product[]): { min: number; max: number } | null {
  const values = products.map((product) => product.currentPriceInr).filter((price): price is number => price !== null && Number.isFinite(price));
  if (!values.length) return null;
  return { min: Math.min(...values), max: Math.max(...values) };
}

export function getRelatedProducts(products: Product[], product: Product, limit = 4): Product[] {
  if (product.relatedSlugs?.length) return product.relatedSlugs.map((slug) => products.find((candidate) => candidate.slug === slug)).filter((candidate): candidate is Product => Boolean(candidate)).slice(0, limit);
  return products.filter((candidate) => candidate.id !== product.id && (candidate.collections?.some((collection) => product.collections?.includes(collection)) || candidate.collection === product.collection)).slice(0, limit);
}
