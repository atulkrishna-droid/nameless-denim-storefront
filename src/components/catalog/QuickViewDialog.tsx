import { useEffect, useRef } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { getAvailableSizes } from '../../services/catalog';
import { Price } from './Price';
import { ProductGallery } from './ProductGallery';
import { useCartContext } from '../commerce/CartProvider';
import { openCartDrawer } from '../commerce/CartDrawer';

export function QuickViewDialog({ product, open, onClose }: { product: Product; open: boolean; onClose: () => void }) {
  const [size, setSize] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const cart = useCartContext();
  const sizes = getAvailableSizes(product);
  const observedSizes = [...new Set(product.variants.map((variant) => variant.size))].sort((a, b) => a - b);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useEffect(() => { setSize(null); setMessage(''); }, [product.id, open]);

  return (
    <dialog ref={dialogRef} className="quick-view-dialog" aria-labelledby={`quick-view-${product.id}`} onClose={onClose} onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}>
      <button className="dialog-close" type="button" aria-label="Close quick view" onClick={onClose}><X size={19} /></button>
      <div className="quick-view-dialog__content">
        <ProductGallery images={product.images} productName={product.name} sourcePreview={product.sourceImported} />
        <div><p className="eyebrow">QUICK VIEW</p><h2 id={`quick-view-${product.id}`}>{product.name}</h2><Price amount={product.currentPriceInr} originalAmount={product.originalPriceVerification === 'verified' ? product.originalPriceInr : null} />{product.sourceImported && <p className="product-source-note">Source-observed price · approval pending</p>}
          {product.description && <><p className="quick-view-dialog__description">{product.description}</p>{product.sourceImported && product.descriptionVerification !== 'verified' && <p className="product-source-note">Source description · awaiting owner review</p>}</>}
          {sizes.length ? <fieldset className="quick-view-size"><legend>Waist size</legend>{sizes.map((item) => <button key={item} type="button" aria-pressed={size === item} className={size === item ? 'is-selected' : ''} onClick={() => { setSize(item); setMessage(''); }}>{item}</button>)}</fieldset> : observedSizes.length ? <fieldset className="quick-view-size"><legend>Source-listed sizes · preview only</legend>{observedSizes.map((item) => <button key={item} type="button" aria-pressed={size === item} className={size === item ? 'is-selected' : ''} onClick={() => { setSize(item); setMessage(''); }}>{item}</button>)}</fieldset> : <p className="quick-view-dialog__sizes">Verified size and stock information is not available.</p>}
          <button className="button button--primary quick-view-add" type="button" disabled={!size || (product.sourceImported ? product.currentPriceInr === null : product.currentPriceVerification !== 'verified')} onClick={() => { if (size) { const result = product.sourceImported ? cart.addPresentation(product.id, size) : cart.add(product.id, size); setMessage(result.message); if (result.ok) { onClose(); openCartDrawer(); } } }}>{product.sourceImported ? 'Add to presentation bag' : 'Add to bag'}</button><p className="quick-view-dialog__sizes" aria-live="polite">{message || (!size && (sizes.length || product.sourceImported) ? 'Select a size to continue.' : product.sourceImported ? 'Presentation item only. No inventory is reserved.' : '')}</p>
          <Link className="button button--primary" to={`/products/${product.slug}/`} onClick={onClose}>View product <ArrowRight size={16} /></Link>
        </div>
      </div>
    </dialog>
  );
}
