import { useState } from 'react';
import type { ProductImage as ProductImageData } from '../../types';

interface ProductImageProps {
  images: ProductImageData[];
  productName: string;
  className?: string;
  sourcePreview?: boolean;
}

export function ProductImage({ images, productName, className = '', sourcePreview = false }: ProductImageProps) {
  const image = images.find((candidate) => candidate.permission === 'approved' || (sourcePreview && candidate.permission === 'pending'));
  const [failed, setFailed] = useState(false);
  if (!image || failed) {
    return <div className={`product-image-placeholder ${className}`} role="img" aria-label={`${productName}: product photograph unavailable`}><span>Image unavailable</span></div>;
  }
  return <img className={`product-image ${className}`} src={image.src} alt={image.alt || productName} loading="lazy" onError={() => setFailed(true)} />;
}
