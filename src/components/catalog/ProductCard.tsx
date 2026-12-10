import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { getAvailableSizes } from '../../services/catalog';
import { Price } from './Price';
import { ProductImage } from './ProductImage';
import { WishlistButton } from '../commerce/WishlistButton';
import { QuickViewDialog } from './QuickViewDialog';

export function ProductCard({ product }: { product: Product }) {
  const [quickView, setQuickView] = useState(false);
  const [previewSecond, setPreviewSecond] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const approvedImages = product.images.filter((image) => image.permission === 'approved');
  const activePreview = approvedImages[previewSecond ? 1 : 0];
  const sizes = getAvailableSizes(product);
  return (
    <>
      <article className="catalog-product-card">
        <div className="catalog-product-card__media">
          <Link to={`/products/${product.slug}/`} aria-label={`View ${product.name}`} onPointerEnter={(event) => setPreviewSecond(event.pointerType === 'mouse' && approvedImages.length > 1)} onPointerLeave={() => setPreviewSecond(false)} onFocus={() => setPreviewSecond(approvedImages.length > 1)} onBlur={() => setPreviewSecond(false)}>
            <motion.div className="product-card-image-motion" whileHover={reduceMotion ? undefined : { scale: 1.025 }} whileTap={{ scale: .99 }} transition={{ duration: reduceMotion ? 0 : .28, ease: 'easeOut' }}>
              {activePreview && activePreview.src !== failedSrc ? <AnimatePresence initial={false} mode="wait"><motion.img key={activePreview.src} className="product-image" src={activePreview.src} alt={activePreview.alt || product.name} width={activePreview.width ?? undefined} height={activePreview.height ?? undefined} loading="lazy" decoding="async" sizes="(max-width: 760px) 50vw, (max-width: 1050px) 33vw, 25vw" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : .2 }} onError={() => setFailedSrc(activePreview.src)} /></AnimatePresence> : <ProductImage images={product.images.filter((image) => image.permission === 'approved')} productName={product.name} />}
            </motion.div>
          </Link>
          {product.sourceImported && <span className="catalog-source-badge">NAMeless source</span>}
          <WishlistButton productId={product.id} />
          <button className="quick-view-trigger" type="button" onClick={() => setQuickView(true)}><Eye size={15} /> Quick view</button>
        </div>
        <div className="catalog-product-card__details">
          <Link className="catalog-product-card__name" to={`/products/${product.slug}/`}>{product.name}<ArrowUpRight size={14} aria-hidden="true" /></Link>
          <Price amount={product.currentPriceInr} originalAmount={product.originalPriceVerification === 'verified' ? product.originalPriceInr : null} />
          {(product.fitVerification === 'verified' || product.sourceImported) && product.fits.length > 0 && <p className="catalog-product-card__fit">{product.fits[0].replace('-', ' ')} fit</p>}
          <p className="catalog-product-card__sizes">{sizes.length ? `Available sizes: ${sizes.join(', ')}` : product.sourceImported && product.variants.length ? `Source-listed sizes: ${[...new Set(product.variants.map((variant) => variant.size))].sort((a, b) => a - b).join(', ')}` : 'Size options not listed'}</p>
        </div>
      </article>
      <QuickViewDialog product={product} open={quickView} onClose={() => setQuickView(false)} />
    </>
  );
}
