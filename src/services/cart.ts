import type { Product, ProductVariant } from '../types';
import type { CartLine } from '../types/commerce';
import { isPublishableProduct } from './catalog';

export const CART_STORAGE_KEY = 'nameless-denim-cart-v1';
export const PRESENTATION_CART_STORAGE_KEY = 'nameless-denim-presentation-cart-v1';
export const CART_EVENT = 'nameless-cart-change';
export const MAX_CART_QUANTITY = 100;

export class CartAddSubmissionGuard {
  private lockedUntil = new Map<string, number>();
  constructor(private readonly cooldownMs = 450) {}
  acquire(key: string, now = Date.now()): boolean {
    const until = this.lockedUntil.get(key) ?? 0;
    if (until > now) return false;
    this.lockedUntil.set(key, now + this.cooldownMs);
    return true;
  }
}

function priceToPaise(priceInr: number): number | null {
  if (!Number.isFinite(priceInr) || priceInr < 0) return null;
  const paise = Math.round(priceInr * 100);
  return Number.isSafeInteger(paise) ? paise : null;
}

function productSizeIdentity(product: Product, variant: ProductVariant): string {
  return `${product.id}-size-${variant.size}`;
}

function legacyVariantIdentity(product: Product, variant: ProductVariant): string {
  return variant.sku || productSizeIdentity(product, variant);
}

export function makeCartLine(product: Product, variant: ProductVariant | null | undefined, quantity = 1): CartLine | null {
  if (!isPublishableProduct(product) || product.currentPriceInr === null || priceToPaise(product.currentPriceInr) === null || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > MAX_CART_QUANTITY) return null;
  if (!variant || variant.verification !== 'verified' || variant.stock !== 'in-stock' || !product.variants.some((item) => item === variant || (item.size === variant.size && item.sku === variant.sku))) return null;
  const image = product.images.find((item) => item.permission === 'approved');
  const variantId = productSizeIdentity(product, variant);
  return {
    key: `${product.id}:${variantId}`, productId: product.id, productSlug: product.slug, productName: product.name,
    selectedSize: variant.size, variantId, sku: variant.sku, unitPriceInr: product.currentPriceInr,
    quantity, imageSrc: image?.src ?? null, imageAlt: image?.alt ?? `${product.name} product image`, availability: 'in-stock',
  };
}

export function makePresentationCartLine(product: Product, size: number, quantity = 1): CartLine | null {
  if (!product.sourceImported || product.presentation?.presentationMode !== 'source-snapshot' || product.currentPriceInr === null || priceToPaise(product.currentPriceInr) === null || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > MAX_CART_QUANTITY) return null;
  if (!product.variants.some((variant) => variant.size === size)) return null;
  const image = product.images.find((item) => item.permission === 'approved');
  return {
    key: `${product.id}:presentation-size-${size}`, productId: product.id, productSlug: product.slug, productName: product.name,
    selectedSize: size, variantId: `${product.id}-presentation-size-${size}`, sku: null, unitPriceInr: product.currentPriceInr,
    quantity, imageSrc: image?.src ?? null, imageAlt: image?.alt ?? `${product.name} official product photograph`, availability: 'presentation-only',
  };
}

export function addCartLine(lines: CartLine[], incoming: CartLine): CartLine[] {
  if (!Number.isSafeInteger(incoming.quantity) || incoming.quantity < 1 || incoming.quantity > MAX_CART_QUANTITY || priceToPaise(incoming.unitPriceInr) === null) return lines;
  const matching = lines.filter((line) => line.key === incoming.key);
  const existingQuantity = matching.reduce((sum, line) => sum + line.quantity, 0);
  if (!Number.isSafeInteger(existingQuantity) || existingQuantity + incoming.quantity > MAX_CART_QUANTITY) return lines;
  const merged: CartLine = { ...(matching[0] ?? incoming), ...incoming, quantity: existingQuantity + incoming.quantity };
  if (matching.length === 0) return [...lines, merged];
  const firstIndex = lines.findIndex((line) => line.key === incoming.key);
  const next = lines.filter((line) => line.key !== incoming.key);
  next.splice(Math.min(firstIndex, next.length), 0, merged);
  return next;
}

export function updateCartQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  if (!Number.isSafeInteger(quantity) || quantity > MAX_CART_QUANTITY) return lines;
  if (quantity < 1) return lines.filter((line) => line.key !== key);
  return lines.map((line) => line.key === key ? { ...line, quantity } : line);
}

export function removeCartLine(lines: CartLine[], key: string): CartLine[] { return lines.filter((line) => line.key !== key); }
export function changeCartVariant(lines: CartLine[], key: string, replacement: CartLine): CartLine[] {
  const existing = lines.find((line) => line.key === key);
  if (!existing || existing.productId !== replacement.productId) return lines;
  const remaining = removeCartLine(lines, key);
  const destination = remaining.find((line) => line.key === replacement.key);
  if (destination && destination.quantity + existing.quantity > MAX_CART_QUANTITY) return lines;
  return addCartLine(remaining, { ...replacement, quantity: existing.quantity });
}
export function cartLineTotalInr(line: CartLine): number {
  const unitPaise = priceToPaise(line.unitPriceInr);
  if (unitPaise === null || !Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > MAX_CART_QUANTITY) return 0;
  return (unitPaise * line.quantity) / 100;
}

/** Performs all bag arithmetic in integer paise; the public model remains INR. */
export function cartSubtotal(lines: CartLine[]): number {
  const subtotalPaise = lines.reduce((sum, line) => {
    const unitPaise = priceToPaise(line.unitPriceInr);
    if (unitPaise === null || !Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > MAX_CART_QUANTITY) return sum;
    return sum + unitPaise * line.quantity;
  }, 0);
  return subtotalPaise / 100;
}

export function cartItemCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + (Number.isSafeInteger(line.quantity) && line.quantity > 0 && line.quantity <= MAX_CART_QUANTITY ? line.quantity : 0), 0);
}

export function validateCartLines(value: unknown, products: Product[]): CartLine[] {
  if (!Array.isArray(value)) return [];
  let result: CartLine[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Partial<CartLine>;
    const product = products.find((candidate) => candidate.id === item.productId && candidate.slug === item.productSlug);
    const variant = product?.variants.find((candidate) => candidate.verification === 'verified' && candidate.stock === 'in-stock' && candidate.size === item.selectedSize && (productSizeIdentity(product, candidate) === item.variantId || legacyVariantIdentity(product, candidate) === item.variantId));
    if (!product || !variant || !Number.isSafeInteger(item.quantity) || (item.quantity as number) < 1) continue;
    const line = makeCartLine(product, variant, item.quantity);
    if (line) result = addCartLine(result, line);
  }
  return result;
}

export function readCart(products: Product[], storage?: Pick<Storage, 'getItem' | 'setItem'> | null): CartLine[] {
  try {
    const target = storage === undefined ? (typeof window !== 'undefined' ? window.localStorage : null) : storage;
    if (!target) return [];
    const raw = target.getItem(CART_STORAGE_KEY) ?? '[]';
    let parsed: unknown;
    try { parsed = JSON.parse(raw); }
    catch { try { target.setItem(CART_STORAGE_KEY, '[]'); } catch { /* Keep recovery local if storage is read-only. */ } return []; }
    const validated = validateCartLines(parsed, products);
    try {
      const canonical = JSON.stringify(validated);
      if (raw !== canonical) target.setItem(CART_STORAGE_KEY, canonical);
    } catch { /* Validated in-memory items remain usable if storage is read-only. */ }
    return validated;
  } catch { return []; }
}

export function readPresentationCart(products: Product[], storage?: Pick<Storage, 'getItem' | 'setItem'> | null): CartLine[] {
  try {
    const target = storage === undefined ? (typeof window !== 'undefined' ? window.localStorage : null) : storage;
    if (!target) return [];
    const raw = target.getItem(PRESENTATION_CART_STORAGE_KEY) ?? '[]';
    let parsed: unknown;
    try { parsed = JSON.parse(raw); }
    catch { try { target.setItem(PRESENTATION_CART_STORAGE_KEY, '[]'); } catch { /* Keep recovery local if storage is read-only. */ } return []; }
    let result: CartLine[] = [];
    if (Array.isArray(parsed)) for (const value of parsed) {
      if (!value || typeof value !== 'object') continue;
      const item = value as Partial<CartLine>;
      const product = products.find((candidate) => candidate.id === item.productId && candidate.slug === item.productSlug);
      const line = product && item.availability === 'presentation-only' && Number.isSafeInteger(item.quantity) && (item.quantity as number) > 0
        ? makePresentationCartLine(product, Number(item.selectedSize), item.quantity)
        : null;
      if (line) result = addCartLine(result, line);
    }
    try {
      const canonical = JSON.stringify(result);
      if (raw !== canonical) target.setItem(PRESENTATION_CART_STORAGE_KEY, canonical);
    } catch { /* Validated in-memory items remain usable if storage is read-only. */ }
    return result;
  } catch { return []; }
}

export function writePresentationCart(lines: CartLine[], storage?: Pick<Storage, 'getItem' | 'setItem'> | null) {
  try {
    const target = storage === undefined ? (typeof window !== 'undefined' ? window.localStorage : null) : storage;
    target?.setItem(PRESENTATION_CART_STORAGE_KEY, JSON.stringify(lines));
  } catch { /* Current-session state remains available if storage is blocked. */ }
}

export function writeCart(lines: CartLine[], storage?: Pick<Storage, 'getItem' | 'setItem'> | null) {
  try {
    const target = storage === undefined ? (typeof window !== 'undefined' ? window.localStorage : null) : storage;
    target?.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  } catch { /* Current-session state remains available if storage is blocked. */ }
}
