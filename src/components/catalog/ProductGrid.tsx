import type { Product } from '../../types';
import { ProductCard } from './ProductCard';

export function ProductGrid({ products }: { products: Product[] }) {
  return <div className="catalog-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}
