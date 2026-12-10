import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product } from '../types';
import { getProducts } from '../services/catalog';
import { useWishlist } from '../hooks/useWishlist';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Container } from '../components/ui/Container';
import { ProductGrid } from '../components/catalog/ProductGrid';

export function WishlistPage() {
  const wishlist = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  useDocumentTitle('Wishlist');
  useEffect(() => { let active = true; getProducts().then((items) => { if (active) setProducts(items); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  const saved = products.filter((product) => wishlist.ids.includes(product.id));
  return <Container className="commerce-page"><p className="eyebrow">THE DENIM PROJECT / SAVED</p><h1>Your wishlist</h1>{wishlist.syncState === 'error' && <p role="alert">Wishlist changes could not be confirmed by your account. Current display may not reflect saved server data.</p>}{wishlist.syncState === 'guest' && !loading && <p className="account-note">Guest wishlist is saved on this device. Account wishlist sync requires a signed-in session.</p>}{loading || wishlist.syncState === 'guest' ? <p role="status">Loading saved items…</p> : saved.length ? <ProductGrid products={saved}/> : <section className="commerce-empty"><Heart size={30}/><h2>{wishlist.ids.length ? 'Saved items are unavailable' : 'Your wishlist is empty'}</h2><p>{wishlist.ids.length ? 'Saved products are not currently present in the approved catalogue.' : 'There are no published products in your account wishlist.'}</p><Link className="button button--primary" to="/shop/">Explore the catalogue <ArrowRight size={16}/></Link></section>}</Container>;
}
