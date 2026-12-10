import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCartContext } from './CartProvider';
import { formatPrice } from '../catalog/Price';
import { cartLineTotalInr, cartSubtotal } from '../../services/cart';

export function CartDrawer() {
  const cart = useCartContext();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const renderLines = (lines: typeof cart.lines, presentation: boolean) => <section className="cart-drawer__group" aria-label={presentation ? 'Presentation-only items' : 'Approved items'}>
    <h3>{presentation ? 'Presentation preview · not purchasable' : 'Approved items'}</h3>
    {lines.map((line) => <article className="cart-line" key={line.key}>
      {line.imageSrc ? <img src={line.imageSrc} alt={line.imageAlt} /> : <div className="cart-line__image" aria-label="Product image unavailable">Image unavailable</div>}
      <div className="cart-line__details"><Link to={`/products/${line.productSlug}/`} onClick={() => setOpen(false)}>{line.productName}</Link><p>Size {line.selectedSize}{presentation ? ' · presentation preview' : ''}</p><p>{formatPrice(line.unitPriceInr)} each</p><strong>Line total {formatPrice(cartLineTotalInr(line))}</strong><div className="cart-line__controls"><button aria-label={`Decrease quantity of ${line.productName}`} disabled={line.quantity <= 1} onClick={() => cart.setQuantity(line.key, line.quantity - 1)}><Minus size={14}/></button><span>{line.quantity}</span><button aria-label={`Increase quantity of ${line.productName}`} disabled={line.quantity >= cart.maxQuantity} onClick={() => cart.setQuantity(line.key, line.quantity + 1)}><Plus size={14}/></button><button aria-label={`Remove ${line.productName}`} onClick={() => cart.remove(line.key)}><Trash2 size={15}/></button></div></div>
    </article>)}
  </section>;

  useEffect(() => {
    const openDrawer = () => { triggerRef.current = document.activeElement as HTMLElement; setOpen(true); };
    window.addEventListener('nameless-open-cart', openDrawer);
    return () => window.removeEventListener('nameless-open-cart', openDrawer);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return <dialog ref={dialogRef} className="cart-drawer" aria-labelledby="cart-drawer-title" onClose={() => { setOpen(false); triggerRef.current?.focus(); }} onClick={(event) => { if (event.target === dialogRef.current) setOpen(false); }}>
    <header><div><p className="eyebrow">YOUR SELECTION</p><h2 id="cart-drawer-title">Your bag <span>({cart.count})</span></h2></div><button type="button" className="icon-button" aria-label="Close cart" onClick={() => setOpen(false)}><X size={20} /></button></header>
    <div className="cart-drawer__body">
      {!cart.ready ? <p role="status">Loading your bag…</p> : !cart.lines.length ? <div className="cart-empty"><ShoppingBag size={28} /><h3>Your bag is empty</h3><p>Approved products are not available to add yet.</p><Link className="button button--primary" to="/shop/" onClick={() => setOpen(false)}>Explore the catalogue</Link></div> : <>
        {cart.presentationLines.length > 0 && renderLines(cart.presentationLines, true)}
        {cart.realLines.length > 0 && renderLines(cart.realLines, false)}
      </>}
    </div>
    {cart.lines.length > 0 && <footer>
      {cart.presentationLines.length > 0 && <div><span>Presentation subtotal · no order</span><strong>{formatPrice(cartSubtotal(cart.presentationLines))}</strong></div>}
      {cart.realLines.length > 0 && <div><span>Approved item subtotal</span><strong>{formatPrice(cartSubtotal(cart.realLines))}</strong></div>}
      {cart.presentationLines.length > 0 && <p>Presentation items are stored separately from approved items. No stock is reserved; no order or payment can be made.</p>}
      <p>Shipping estimate awaiting configuration.</p><Link className="button button--primary" to="/checkout/" onClick={() => setOpen(false)}>Checkout preparation preview <ArrowRight size={16}/></Link><Link className="cart-drawer__continue" to="/cart/" onClick={() => setOpen(false)}>View full bag</Link></footer>}
  </dialog>;
}

export function openCartDrawer() { window.dispatchEvent(new Event('nameless-open-cart')); }
