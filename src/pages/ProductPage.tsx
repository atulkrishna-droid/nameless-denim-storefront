import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import type { Product } from '../types';
import { getAvailableSizes, getProducts, getRelatedProducts } from '../services/catalog';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Container } from '../components/ui/Container';
import { StatusPanel } from '../components/ui/StatusPanel';
import { Price } from '../components/catalog/Price';
import { ProductGallery } from '../components/catalog/ProductGallery';
import { ProductGrid } from '../components/catalog/ProductGrid';
import { SizeGuideDialog } from '../components/catalog/SizeGuideDialog';
import { WishlistButton } from '../components/commerce/WishlistButton';
import { useCartContext } from '../components/commerce/CartProvider';
import { openCartDrawer } from '../components/commerce/CartDrawer';
import { MAX_CART_QUANTITY } from '../services/cart';

export function ProductPage() {
  const { slug = '' } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [bagMessage, setBagMessage] = useState('');
  const cart = useCartContext();

  useEffect(() => {
    let current = true;
    getProducts().then((items) => { if (current) setProducts(items); }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, []);

  const product = products.find((item) => item.slug === slug);
  useDocumentTitle(product?.name ?? (loading ? 'Loading product' : 'Product unavailable'));
  const sizes = product ? getAvailableSizes(product) : [];
  const observedSizes = product ? [...new Set(product.variants.map((variant) => variant.size))].sort((a, b) => a - b) : [];
  const selectedVariant = product?.variants.find((variant) => variant.size === selectedSize && variant.verification === 'verified' && variant.stock === 'in-stock');
  const related = useMemo(() => product ? getRelatedProducts(products, product) : [], [product, products]);

  if (loading) return <Container className="product-state"><p className="eyebrow">THE DENIM PROJECT</p><h1>Loading product…</h1></Container>;
  if (!product) return <Container className="product-state"><Link className="back-link" to="/shop/"><ArrowLeft size={15} /> Back to shop</Link><StatusPanel eyebrow="PRODUCT DATA" title="This product is not available in the approved catalogue."><p>No verified record is currently published for this product route. Product details are withheld until the catalogue is approved.</p></StatusPanel></Container>;

  const allVariantsVerified = product.variants.length > 0 && product.variants.every((variant) => variant.verification === 'verified');
  const allOutOfStock = allVariantsVerified && product.variants.every((variant) => variant.stock === 'out-of-stock');

  return (
    <div className="product-page"><Container>
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/shop/">Shop</Link><span aria-hidden="true">/</span><span>{product.name}</span></nav>
      <div className="product-detail-layout">
          <ProductGallery images={product.images} productName={product.name} sourcePreview={product.sourceImported} />
        <section className="product-info" aria-labelledby="product-title">
          <p className="eyebrow">{(product.collections?.length ? product.collections : [product.collection]).map((entry) => entry.replaceAll('-', ' ').toUpperCase()).join(' / ')}</p><h1 id="product-title">{product.name}</h1>
          <Price amount={product.currentPriceInr} originalAmount={product.originalPriceVerification === 'verified' ? product.originalPriceInr : null} />
          {product.sourceImported && <p className="product-source-note">Price observed on the NAMeless source site {product.sourceObservedAt ? new Date(product.sourceObservedAt).toLocaleDateString('en-IN') : ''}. Reconfirm before any sale.</p>}
          {product.description && (product.descriptionVerification === 'verified' || product.sourceImported) ? <><p className="product-description">{product.description}</p>{product.sourceImported && product.descriptionVerification !== 'verified' && <p className="product-source-note">Original source description · awaiting owner review</p>}</> : <p className="product-data-pending">Product description awaits owner verification.</p>}
          {product.colourVerification === 'verified' && product.colour && <p className="product-attribute"><span>Colour</span>{product.colour}</p>}
          {product.washVerification === 'verified' && product.wash && <p className="product-attribute"><span>Wash</span>{product.wash}</p>}
          <div className="product-size-heading"><span>Waist size</span><button type="button" onClick={() => setSizeGuideOpen(true)}>Size guide</button></div>
          {sizes.length ? <div className="product-size-options" role="radiogroup" aria-label="Available waist sizes">{product.variants.filter((variant) => variant.verification === 'verified').map((variant) => <button type="button" role="radio" aria-checked={selectedSize === variant.size} key={`${variant.sku ?? product.id}-${variant.size}`} disabled={variant.stock !== 'in-stock'} className={selectedSize === variant.size ? 'is-selected' : ''} onClick={() => { setSelectedSize(variant.size); setBagMessage(''); }}>{variant.size}</button>)}</div> : observedSizes.length ? <><p className="product-stock product-stock--pending">Source-listed waist sizes · live stock is not checked</p><div className="product-size-options" role="radiogroup" aria-label="Source-listed waist sizes for presentation preview">{observedSizes.map((size) => <button type="button" role="radio" aria-checked={selectedSize === size} key={size} className={selectedSize === size ? 'is-selected' : ''} onClick={() => { setSelectedSize(size); setBagMessage(''); }}>{size}</button>)}</div></> : <p className="product-stock product-stock--pending">{allOutOfStock ? 'Out of stock' : 'Verified size and stock information is unavailable.'}</p>}
          <p className="product-stock" aria-live="polite">{selectedVariant ? 'In stock for selected size' : allOutOfStock ? 'Out of stock' : ''}</p>
          <div className="product-quantity"><span>Quantity</span><div><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={15} /></button><output aria-live="polite">{quantity}</output><button type="button" aria-label="Increase quantity" disabled={quantity >= MAX_CART_QUANTITY} onClick={() => setQuantity((value) => Math.min(MAX_CART_QUANTITY, value + 1))}><Plus size={15} /></button></div></div>
          <div className="product-actions"><button className="button button--primary product-add-button" type="button" disabled={product.sourceImported ? !selectedSize || product.currentPriceInr === null : !selectedVariant || product.currentPriceVerification !== 'verified'} onClick={() => { if (product.sourceImported && selectedSize) { const result = cart.addPresentation(product.id, selectedSize, quantity); setBagMessage(result.message); if (result.ok) openCartDrawer(); return; } if (!selectedVariant) return; const result = cart.add(product.id, selectedVariant.size, quantity); setBagMessage(result.message); if (result.ok) openCartDrawer(); }}>{product.sourceImported ? 'Add to presentation bag' : 'Add to bag'} <ArrowRight size={16} /></button><WishlistButton productId={product.id} /></div>
          <p className="product-action-status" aria-live="polite">{bagMessage || (product.sourceImported ? 'Presentation item only. No inventory is reserved and no order can be created.' : !selectedVariant && sizes.length > 0 ? 'Select an available size to continue.' : '')}</p>
          {(product.fabricVerification === 'verified' && product.fabric) || (product.compositionVerification === 'verified' && product.composition) ? <div className="product-verified-detail"><h2>Fabric details</h2>{product.fabricVerification === 'verified' && product.fabric && <p>{product.fabric}</p>}{product.compositionVerification === 'verified' && product.composition && <p>{product.composition}</p>}</div> : null}
          {product.careVerification === 'verified' && product.careInstructions && <div className="product-verified-detail"><h2>Care</h2><p>{product.careInstructions}</p></div>}
          <div className="product-service-note"><h2>Delivery & returns</h2><p>Current shipping and returns details will be shown after owner-approved policy copy is connected.</p></div>
        </section>
      </div>
      <SizeGuideDialog product={product} open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
      <section className="related-products"><div className="related-products__heading"><div><p className="eyebrow">CONTINUE EXPLORING</p><h2>Related denim</h2></div><Link to="/shop/">Shop all <ArrowRight size={15} /></Link></div>{related.length ? <ProductGrid products={related} /> : <p className="related-products__empty">No related approved products are available yet.</p>}</section>
    </Container></div>
  );
}
