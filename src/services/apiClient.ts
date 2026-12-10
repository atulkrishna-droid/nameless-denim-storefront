const apiBase = (import.meta.env?.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '/api/v1';

export class ApiError extends Error {
  constructor(public readonly status: number, public readonly code: string, message: string) { super(message); this.name = 'ApiError'; }
}

export interface ApiCustomer { name: string; email: string; phone: string | null; emailVerified: boolean; createdAt: string }
export interface ApiAddress { id: string; fullName: string; phone: string; addressLine1: string; addressLine2: string | null; city: string; state: string; postalCode: string; countryCode: string; isDefault: boolean; createdAt: string; updatedAt: string }
export interface ApiProduct {
  id: string; name: string; slug: string; collection: string; collections: string[]; description: string | null; fits: string[]; colour: string | null; wash: string | null;
  currentPriceInr: string | null; originalPriceInr: string | null; purchasable: boolean;
  variants: Array<{ size: number; sku: string | null; availability: 'UNKNOWN' | 'AVAILABLE' | 'UNAVAILABLE' }>;
  fabric: string | null; composition: string | null; careInstructions: string | null; newArrivalDate: string | null; sizeGuide: unknown;
  images: Array<{ url: string; alt: string }>;
}
export interface ApiImportedProduct extends ApiProduct {
  id: string; collections: string[]; approval: string; sourceImported: true; sourceObservedAt: string | null; sourceUrl: string | null;
  collectionVerification: string; descriptionVerification: string; fitVerification: string; fitCandidates: string[]; colourVerification: string; washVerification: string;
  currentPriceVerification: string; sourceObservedRegularPriceInr: string | null; originalPriceVerification: string;
  fabric: string | null; fabricVerification: string; composition: string | null; compositionVerification: string;
  careInstructions: string | null; careVerification: string; sizeGuide: unknown; sizeGuideVerification: string;
  newArrivalDate: string | null; newArrivalDateVerification: string;
  variants: Array<{ size: number; sku: string | null; verification: string; availability: 'UNKNOWN' | 'AVAILABLE' | 'UNAVAILABLE'; sourceAvailabilityAtExtraction: 'unknown' | 'in-stock' | 'out-of-stock'; sourceObservedAt: string | null }>;
  images: Array<{ url: string; alt: string; permission: 'approved' | 'pending' | 'denied'; sourceUrl: string | null; sourceSha256: string | null; width: number | null; height: number | null; sourceMimeType: string | null }>;
  relatedSlugs: string[];
}
export interface ApiCart {
  lines: Array<{ productSlug: string; productName: string; sku: string | null; size: number; quantity: number; unitPriceInr: string; lineSubtotalInr: string; image: string | null }>;
  subtotalInr: string; removedUnavailableItems: number;
}
export interface ApiWishlist { products: Array<{ slug: string }> }

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  let payload: unknown;
  const controller = new AbortController();
  const timeout = globalThis.setTimeout(() => controller.abort(), 12_000);
  try {
    response = await fetch(`${apiBase}${path}`, { ...init, signal: init.signal ?? controller.signal, credentials: 'include', headers: { ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers } });
    payload = response.status === 204 ? null : await response.json().catch(() => null);
  } catch {
    throw new ApiError(0, 'BACKEND_UNAVAILABLE', 'The storefront service could not be reached in time. Check your connection; nothing was saved.');
  } finally {
    globalThis.clearTimeout(timeout);
  }
  if (!response.ok) {
    const error = payload && typeof payload === 'object' && 'error' in payload ? (payload as { error?: { code?: string; message?: string } }).error : undefined;
    throw new ApiError(response.status, error?.code ?? 'API_ERROR', error?.message ?? 'The request could not be completed.');
  }
  return payload as T;
}

const json = (method: string, body?: unknown): RequestInit => ({ method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });

export const customerApi = {
  register: (input: { name: string; email: string; phone: string; password: string; passwordConfirmation: string }) => apiRequest<{ data: { customer: ApiCustomer }; meta: { emailVerification: { verified: boolean; deliveryConfigured: boolean; message: string } } }>('/auth/register', json('POST', input)),
  forgotPassword: (email: string) => apiRequest<{ data: { accepted: boolean; deliveryConfigured: boolean; message: string } }>('/auth/forgot-password', json('POST', { email })),
  login: (input: { email: string; password: string }) => apiRequest<{ data: { customer: ApiCustomer } }>('/auth/login', json('POST', input)),
  logout: () => apiRequest<void>('/auth/logout', json('POST')),
  current: () => apiRequest<{ data: { customer: ApiCustomer } }>('/auth/me'),
  updateProfile: (input: { name: string; phone?: string }) => apiRequest('/customers/me', json('PATCH', input)),
  addresses: () => apiRequest<{ data: { addresses: ApiAddress[] } }>('/customers/me/addresses'),
  addAddress: (input: Omit<ApiAddress, 'id' | 'createdAt' | 'updatedAt'>) => apiRequest<{ data: { address: ApiAddress } }>('/customers/me/addresses', json('POST', input)),
  updateAddress: (id: string, input: Partial<Omit<ApiAddress, 'id' | 'createdAt' | 'updatedAt'>>) => apiRequest<{ data: { address: ApiAddress } }>(`/customers/me/addresses/${encodeURIComponent(id)}`, json('PATCH', input)),
  setDefaultAddress: (id: string) => apiRequest(`/customers/me/addresses/${encodeURIComponent(id)}/default`, json('PUT')),
  deleteAddress: (id: string) => apiRequest<void>(`/customers/me/addresses/${encodeURIComponent(id)}`, json('DELETE')),
};

export const productApi = {
  list: () => apiRequest<{ data: { products: ApiProduct[] } }>('/products'),
  bySlug: (slug: string) => apiRequest<{ data: { product: ApiProduct } }>(`/products/${encodeURIComponent(slug)}`),
  importPreview: () => apiRequest<{ data: { products: ApiImportedProduct[] } }>('/products/import-preview/all'),
};

export const cartApi = {
  get: () => apiRequest<{ data: { cart: ApiCart } }>('/cart'),
  add: (input: { productSlug: string; size: number; quantity: number }) => apiRequest<{ data: { cart: ApiCart } }>('/cart/items', json('POST', input)),
  update: (input: { productSlug: string; size: number; quantity: number }) => apiRequest<{ data: { cart: ApiCart } }>('/cart/items', json('PATCH', input)),
  remove: (input: { productSlug: string; size: number }) => apiRequest<{ data: { cart: ApiCart } }>('/cart/items', json('DELETE', input)),
  clear: () => apiRequest<void>('/cart', json('DELETE')),
  validate: () => apiRequest('/cart/validate', json('POST')),
};

export const wishlistApi = {
  get: () => apiRequest<{ data: { products: ApiWishlist['products'] } }>('/wishlist'),
  add: (productSlug: string) => apiRequest('/wishlist/items', json('POST', { productSlug })),
  remove: (productSlug: string) => apiRequest<void>('/wishlist/items', json('DELETE', { productSlug })),
};

export const orderApi = { history: () => apiRequest('/orders'), byNumber: (orderNumber: string) => apiRequest(`/orders/${encodeURIComponent(orderNumber)}`) };

export function isBackendUnavailable(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 0 || error.status === 503);
}
