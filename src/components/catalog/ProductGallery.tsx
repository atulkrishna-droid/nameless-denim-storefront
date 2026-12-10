import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProductImage as ProductImageData } from '../../types';
import { ProductImage } from './ProductImage';

export function ProductGallery({ images, productName, sourcePreview = false }: { images: ProductImageData[]; productName: string; sourcePreview?: boolean }) {
  const approved = images.filter((image) => image.permission === 'approved');
  const [index, setIndex] = useState(0);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [direction, setDirection] = useState<-1 | 1>(1);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const reduceMotion = useReducedMotion();
  const image = approved[index];
  useEffect(() => { setIndex(0); setFailedSrc(null); }, [images, productName]);
  const move = (nextDirection: -1 | 1) => {
    if (approved.length < 2) return;
    setDirection(nextDirection);
    setIndex((current) => (current + nextDirection + approved.length) % approved.length);
  };
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => { pointerStart.current = { x: event.clientX, y: event.clientY }; };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || approved.length < 2) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) > 52 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) move(deltaX < 0 ? 1 : -1);
  };

  return (
    <div className="product-gallery">
      <div className="product-gallery__main" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { pointerStart.current = null; }}>
        <AnimatePresence initial={false} mode="wait" custom={direction}>
          {image && failedSrc !== image.src ? <motion.img key={image.src} custom={direction} src={image.src} alt={image.alt || productName} width={image.width ?? undefined} height={image.height ?? undefined} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" sizes="(max-width: 760px) 100vw, 58vw" variants={{ enter: (dir: number) => ({ opacity: 0, x: reduceMotion ? 0 : dir * 24 }), center: { opacity: 1, x: 0 }, exit: (dir: number) => ({ opacity: 0, x: reduceMotion ? 0 : dir * -20 }) }} initial="enter" animate="center" exit="exit" transition={{ duration: reduceMotion ? 0 : .22, ease: 'easeOut' }} onError={() => setFailedSrc(image.src)} /> : <ProductImage images={[]} productName={productName} />}
        </AnimatePresence>
        {approved.length > 1 && <div className="product-gallery__controls"><button type="button" aria-label="Previous product image" onClick={() => move(-1)}><ChevronLeft size={20} /></button><span>{index + 1} / {approved.length}</span><button type="button" aria-label="Next product image" onClick={() => move(1)}><ChevronRight size={20} /></button></div>}
      </div>
      {approved.length > 1 && <div className="product-gallery__thumbs" aria-label="Choose product image">{approved.map((item, itemIndex) => <button type="button" key={`${item.src}-${itemIndex}`} aria-label={`Show image ${itemIndex + 1}`} aria-pressed={index === itemIndex} className={index === itemIndex ? 'is-current' : ''} onClick={() => { setDirection(itemIndex > index ? 1 : -1); setIndex(itemIndex); }}><img src={item.src} alt="" loading="lazy" width={item.width ?? 68} height={item.height ?? 80} /></button>)}</div>}
      {approved.length > 1 && <p className="sr-only" role="status" aria-live="polite">Image {index + 1} of {approved.length}</p>}
      <p className="product-gallery__notice">{sourcePreview ? 'Official NAMeless source photographs. Display use is owner-authorized; product prices and inventory remain unverified.' : 'Only owner-approved product images are displayed.'}</p>
    </div>
  );
}
