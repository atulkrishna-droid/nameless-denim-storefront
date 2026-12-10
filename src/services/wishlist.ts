export const WISHLIST_STORAGE_KEY = 'nameless-denim-wishlist-v1';
export const WISHLIST_EVENT = 'nameless-wishlist-change';

export function normalizeWishlist(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && id.length > 0))] : [];
}

export function toggleWishlistValue(ids: string[], id: string): string[] {
  const current = normalizeWishlist(ids);
  return current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
}
