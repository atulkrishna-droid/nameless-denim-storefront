import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeWishlist, toggleWishlistValue, WISHLIST_EVENT, WISHLIST_STORAGE_KEY } from '../services/wishlist';
import { wishlistApi } from '../services/apiClient';
import { useAccount } from '../components/account/AccountProvider';
import { getProducts } from '../services/catalog';
import type { Product } from '../types';

function readWishlist(): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(WISHLIST_STORAGE_KEY) ?? '[]');
    return normalizeWishlist(value);
  } catch {
    return [];
  }
}
const PRESENTATION_WISHLIST_KEY = 'nameless-denim-presentation-wishlist-v1';
function readPresentationWishlist(): string[] {
  try { return normalizeWishlist(JSON.parse(window.localStorage.getItem(PRESENTATION_WISHLIST_KEY) ?? '[]')); } catch { return []; }
}

export function useWishlist() {
  const account = useAccount();
  const [products, setProducts] = useState<Product[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const [presentationIds, setPresentationIds] = useState<string[]>([]);
  const [syncState, setSyncState] = useState<'guest'|'loading'|'synced'|'error'>('loading');
  const idsRef = useRef(ids);

  useEffect(() => {
    const initial = readWishlist();
    const presentationInitial = readPresentationWishlist();
    idsRef.current = initial;
    setIds(initial);
    setPresentationIds(presentationInitial);
    setSyncState('guest');
    const sync = (event: StorageEvent) => {
      if (event.key === WISHLIST_STORAGE_KEY) {
        const value = readWishlist();
        idsRef.current = value;
        setIds(value);
      }
    };
    const syncLocal = () => {
      const value = readWishlist();
      idsRef.current = value;
      setIds(value);
      setPresentationIds(readPresentationWishlist());
    };
    window.addEventListener('storage', sync);
    window.addEventListener(WISHLIST_EVENT, syncLocal);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(WISHLIST_EVENT, syncLocal);
    };
  }, []);
  useEffect(() => { let active = true; void getProducts().then((items) => { if (active) setProducts(items); }).catch(() => undefined); return () => { active = false; }; }, []);

  useEffect(() => {
    if (!account.ready) return;
    if (!account.customer) { const initial = readWishlist(); idsRef.current = initial; setIds(initial); setSyncState('guest'); return; }
    let active = true;
    idsRef.current = [];
    setIds([]);
    setSyncState('loading');
    wishlistApi.get().then((result) => {
      if (!active) return;
      const slugs = normalizeWishlist(result.data.products.map((product) => product.slug));
      const values = products.filter((product) => slugs.includes(product.slug)).map((product) => product.id);
      idsRef.current = values; setIds(values); setSyncState('synced');
    }).catch(() => { if (active) setSyncState('error'); });
    return () => { active = false; };
  }, [account.customer, account.ready, products]);

  const toggle = useCallback((productId: string) => {
    const current = idsRef.current;
    const product = products.find((item) => item.id === productId);
    if (productId.startsWith('source-') || product?.sourceImported || product?.presentation?.presentationMode === 'illustrative') {
      const next = toggleWishlistValue(readPresentationWishlist(), productId);
      setPresentationIds(next);
      try { window.localStorage.setItem(PRESENTATION_WISHLIST_KEY, JSON.stringify(next)); } catch { /* Keep presentation state for this session. */ }
      window.dispatchEvent(new Event(WISHLIST_EVENT));
      return;
    }
    if (account.customer && syncState !== 'synced') return;
    const next = toggleWishlistValue(current, productId);
    idsRef.current = next;
    setIds(next);
    if (account.customer) {
      const slug = product?.slug;
      if (!slug) { setSyncState('error'); return; }
      const operation = current.includes(productId) ? wishlistApi.remove(slug) : wishlistApi.add(slug);
      void operation.then(() => setSyncState('synced')).catch(() => { idsRef.current = current; setIds(current); setSyncState('error'); });
    } else {
      try { window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next)); } catch { /* Storage may be blocked; keep current-session state. */ }
      window.dispatchEvent(new Event(WISHLIST_EVENT));
    }
  }, [account.customer, products, syncState]);

  const allIds = [...new Set([...ids, ...presentationIds])];
  return { ids: allIds, toggle, has: (productId: string) => allIds.includes(productId), syncState };
}
