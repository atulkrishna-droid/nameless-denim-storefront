import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import type { CheckoutDetails } from '../types/commerce';
import { Container } from '../components/ui/Container';
import { useCartContext } from '../components/commerce/CartProvider';
import { formatPrice } from '../components/catalog/Price';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { cartLineTotalInr, cartSubtotal } from '../services/cart';

const initial: CheckoutDetails = { email: '', name: '', phone: '', address: '', city: '', state: '', pinCode: '' };
const fields: Array<{ key: keyof CheckoutDetails; label: string; type: string; autocomplete: string }> = [
  { key: 'email', label: 'Email address', type: 'email', autocomplete: 'email' }, { key: 'name', label: 'Full name', type: 'text', autocomplete: 'name' },
  { key: 'phone', label: 'Phone number', type: 'tel', autocomplete: 'tel' }, { key: 'address', label: 'Delivery address', type: 'text', autocomplete: 'street-address' },
  { key: 'city', label: 'City', type: 'text', autocomplete: 'address-level2' }, { key: 'state', label: 'State', type: 'text', autocomplete: 'address-level1' },
  { key: 'pinCode', label: 'PIN code', type: 'text', autocomplete: 'postal-code' },
];

export function CheckoutPage() {
  const cart = useCartContext();
  const [details, setDetails] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutDetails, string>>>({});
  const [notice, setNotice] = useState('');
  useDocumentTitle('Checkout preparation');
  const presentationOnly = cart.presentationLines.length > 0;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: typeof errors = {};
    fields.forEach(({ key, label }) => { if (!details[key].trim()) next[key] = `${label} is required.`; });
    if (details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) next.email = 'Enter a valid email address.';
    if (details.pinCode && !/^\d{6}$/.test(details.pinCode)) next.pinCode = 'Enter a 6-digit PIN code.';
    if (details.phone && details.phone.replace(/\D/g, '').length < 10) next.phone = 'Enter a valid phone number.';
    setErrors(next);
    setNotice(Object.keys(next).length ? '' : 'Your details are validated in this session only. Payment and order placement are not connected; no order has been created and no details were sent.');
  };
  return <Container className="commerce-page checkout-page"><Link className="back-link" to="/cart/"><ArrowLeft size={15}/> Back to bag</Link><p className="eyebrow">THE DENIM PROJECT / CHECKOUT</p><h1>{presentationOnly ? 'Checkout preview' : 'Checkout preparation'}</h1>
    {!cart.lines.length ? <section className="commerce-empty"><h2>Your bag is empty</h2><p>Add an item from the catalogue to explore the shopping journey.</p><Link className="button button--primary" to="/shop/">Browse catalogue</Link></section> : presentationOnly ? <section className="checkout-preview"><LockKeyhole size={22}/><h2>Presentation checkout only</h2><p>This local preview uses source-observed prices and size listings. Inventory is unverified. No customer details are needed, no data will be sent, and no order or payment can be created.</p><h3>Presentation items · no order</h3><div className="checkout-preview__items">{cart.presentationLines.map((line) => <p key={line.key}><span>{line.productName} · waist {line.selectedSize} × {line.quantity}</span><strong>{formatPrice(cartLineTotalInr(line))}</strong></p>)}</div><p className="cart-summary__note">Presentation subtotal: {formatPrice(cartSubtotal(cart.presentationLines))} · shipping is not calculated.</p>{cart.realLines.length > 0 && <section className="checkout-preview__separate"><h3>Approved items remain in a separate bag</h3><p>These verified items have not been included in this presentation subtotal. Remove presentation items to continue the separate approved-item checkout preparation.</p>{cart.realLines.map((line) => <p key={line.key}><span>{line.productName} · waist {line.selectedSize} × {line.quantity}</span><strong>{formatPrice(cartLineTotalInr(line))}</strong></p>)}<strong>Approved item subtotal: {formatPrice(cartSubtotal(cart.realLines))}</strong></section>}<Link className="button button--secondary" to="/shop/">Continue exploring</Link></section> : <div className="checkout-layout"><form className="checkout-form" onSubmit={submit} noValidate><h2>Contact and delivery</h2><p>Details are used only for this page session and are not submitted or stored.</p>{fields.map(({ key, label, type, autocomplete }) => <label key={key}>{label}<input type={type} autoComplete={autocomplete} inputMode={key === 'phone' || key === 'pinCode' ? 'numeric' : undefined} value={details[key]} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `checkout-error-${key}` : undefined} onChange={(event) => { setDetails((current) => ({ ...current, [key]: event.target.value })); setNotice(''); }}/>{errors[key] && <span id={`checkout-error-${key}`} className="form-error">{errors[key]}</span>}</label>)}<button className="button button--primary" type="submit">Validate details</button><p className="payment-notice"><LockKeyhole size={17}/> Payment provider unavailable. Card details are not collected and no order can be placed yet.</p><p className="checkout-feedback" role="status">{notice}</p></form><aside className="cart-summary checkout-summary"><h2>Order summary</h2>{cart.realLines.map((line) => <p key={line.key}><span>{line.productName} · Size {line.selectedSize} × {line.quantity}</span><strong>{formatPrice(cartLineTotalInr(line))}</strong></p>)}<p className="cart-summary__subtotal"><span>Subtotal</span><strong>{formatPrice(cartSubtotal(cart.realLines))}</strong></p><p><span>Shipping</span><span>Awaiting configuration</span></p><p className="cart-summary__note">Final payable total is unavailable until shipping charges are approved.</p></aside></div>}
  </Container>;
}
