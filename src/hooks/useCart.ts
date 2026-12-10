import { useCallback, useEffect, useRef, useState } from 'react';
import type { Product } from '../types';
import type { CartLine } from '../types/commerce';
import { CART_EVENT, CART_STORAGE_KEY, PRESENTATION_CART_STORAGE_KEY, MAX_CART_QUANTITY, CartAddSubmissionGuard, addCartLine, cartItemCount, changeCartVariant, makeCartLine, makePresentationCartLine, readCart, readPresentationCart, removeCartLine, updateCartQuantity, writeCart, writePresentationCart } from '../services/cart';
import { getAvailableSizes, getProducts } from '../services/catalog';

function publish(lines: CartLine[]) {
  writeCart(lines);
  window.dispatchEvent(new Event(CART_EVENT));
}

export function useCart() {
  const [products, setProducts] = useState<Product[]>([]);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [presentationLines, setPresentationLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const addGuard = useRef(new CartAddSubmissionGuard());

  useEffect(() => {
    let active = true;
    getProducts().then((records) => {
      if (!active) return;
      setProducts(records);
      const validated = readCart(records);
      setLines(validated);
      setPresentationLines(readPresentationCart(records));
      setReady(true);
    }).catch(() => { if (active) { setLines([]); setReady(true); } });
    return () => { active = false; };
  // Product records are loaded once from the local service.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    const sync = () => { setLines(readCart(products)); setPresentationLines(readPresentationCart(products)); };
    const onStorage = (event: StorageEvent) => { if (event.key === CART_STORAGE_KEY || event.key === PRESENTATION_CART_STORAGE_KEY) sync(); };
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener(CART_EVENT, sync); window.removeEventListener('storage', onStorage); };
  }, [products, ready]);

  const add = useCallback((productId: string, size: number, quantity = 1): { ok: boolean; message: string } => {
    const product = products.find((item) => item.id === productId);
    const variant = product?.variants.find((item) => item.size === size);
    const line = product && variant ? makeCartLine(product, variant, quantity) : null;
    if (!line || !product) return { ok: false, message: 'This product or size is not currently available for purchase.' };
    const next = addCartLine(lines, line);
    if (next === lines) return { ok: false, message: `A maximum of ${MAX_CART_QUANTITY} units is allowed per item.` };
    if (!addGuard.current.acquire(`real:${line.key}`)) return { ok: false, message: 'This item is already being added. Please wait a moment.' };
    setLines(next);
    publish(next);
    return { ok: true, message: `${product.name}, size ${size}, added to your bag.` };
  }, [lines, products]);

  const addPresentation = useCallback((productId: string, size: number, quantity = 1): { ok: boolean; message: string } => {
    const product = products.find((item) => item.id === productId);
    const line = product ? makePresentationCartLine(product, size, quantity) : null;
    if (!product || !line) return { ok: false, message: 'This presentation item is not in the local source snapshot.' };
    const next = addCartLine(presentationLines, line);
    if (next === presentationLines) return { ok: false, message: `A maximum of ${MAX_CART_QUANTITY} units is allowed per item.` };
    if (!addGuard.current.acquire(`presentation:${line.key}`)) return { ok: false, message: 'This item is already being added. Please wait a moment.' };
    setPresentationLines(next);
    writePresentationCart(next);
    window.dispatchEvent(new Event(CART_EVENT));
    return { ok: true, message: `${product.name}, source-listed size ${size}, added to your presentation bag. No stock is reserved.` };
  }, [presentationLines, products]);

  const setQuantity = useCallback((key: string, quantity: number) => {
    if (presentationLines.some((line) => line.key === key)) { setPresentationLines((current) => { const next = updateCartQuantity(current, key, quantity); writePresentationCart(next); window.dispatchEvent(new Event(CART_EVENT)); return next; }); return; }
    setLines((current) => { const next = updateCartQuantity(current, key, quantity); publish(next); return next; });
  }, [presentationLines]);
  const remove = useCallback((key: string) => {
    if (presentationLines.some((line) => line.key === key)) { setPresentationLines((current) => { const next = removeCartLine(current, key); writePresentationCart(next); window.dispatchEvent(new Event(CART_EVENT)); return next; }); return; }
    setLines((current) => { const next = removeCartLine(current, key); publish(next); return next; });
  }, [presentationLines]);
  const changeSize = useCallback((key: string, size: number) => {
    if (presentationLines.some((line) => line.key === key)) {
      setPresentationLines((preview) => {
        const existing = preview.find((line) => line.key === key);
        const product = products.find((item) => item.id === existing?.productId);
        const replacement = product ? makePresentationCartLine(product, size, existing?.quantity ?? 1) : null;
        if (!existing || !replacement) return preview;
        const next = changeCartVariant(preview, key, replacement);
        writePresentationCart(next);
        window.dispatchEvent(new Event(CART_EVENT));
        return next;
      });
      return;
    }
    setLines((current) => {
      const existing = current.find((line) => line.key === key);
      const product = products.find((item) => item.id === existing?.productId);
      const variant = product?.variants.find((item) => item.size === size);
      const replacement = product && variant ? makeCartLine(product, variant, existing?.quantity ?? 1) : null;
      if (!existing || !replacement) return current;
      const next = changeCartVariant(current, key, replacement);
      publish(next);
      return next;
    });
  }, [presentationLines, products]);
  const clear = useCallback(() => { setLines([]); setPresentationLines([]); publish([]); writePresentationCart([]); window.dispatchEvent(new Event(CART_EVENT)); }, []);
  const availableSizes = useCallback((productId: string) => {
    const product = products.find((item) => item.id === productId);
    return product ? product.sourceImported ? [...new Set(product.variants.map((variant) => variant.size))].sort((a, b) => a - b) : getAvailableSizes(product) : [];
  }, [products]);

  const combinedLines = [...lines, ...presentationLines];
  return { lines: combinedLines, realLines: lines, presentationLines, count: cartItemCount(combinedLines), maxQuantity: MAX_CART_QUANTITY, ready, add, addPresentation, setQuantity, remove, changeSize, availableSizes, clear };
}
