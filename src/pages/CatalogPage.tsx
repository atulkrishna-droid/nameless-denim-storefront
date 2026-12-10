import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import type { CollectionSlug, Product, ProductFilters, ProductSort } from '../types';
import { applyCatalogueQuery, emptyFilters, filterProducts, getProducts, searchProducts, sortProducts } from '../services/catalog';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Container } from '../components/ui/Container';
import { CatalogFilters } from '../components/catalog/CatalogFilters';
import { ProductGrid } from '../components/catalog/ProductGrid';

const collections: Record<CollectionSlug, { title: string; eyebrow: string; description: string }> = {
  'denim-jeans': { title: 'Denim Jeans', eyebrow: 'COLLECTION 01', description: 'Explore the Denim Jeans collection.' },
  'premium-denim': { title: 'Premium Denim', eyebrow: 'COLLECTION 02', description: 'Explore the Premium Denim collection.' },
  'plus-size-denim': { title: 'Plus Size Denim', eyebrow: 'COLLECTION 03', description: 'Explore the Plus Size Denim collection.' },
};

interface CatalogPageProps {
  collection?: CollectionSlug;
  search?: boolean;
}

export function CatalogPage({ collection, search = false }: CatalogPageProps) {
  const [searchParams] = useSearchParams();
  const query = search ? (searchParams.get('q') ?? '').trim() : '';
  const fitQuery = searchParams.get('fit');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filters, setFilters] = useState<ProductFilters>(emptyFilters);
  const [sort, setSort] = useState<ProductSort>('featured');
  const collectionInfo = collection ? collections[collection] : null;
  const baseProducts = useMemo(() => {
    const scoped = applyCatalogueQuery(products, collection ?? null, fitQuery);
    return search ? searchProducts(scoped, query) : scoped;
  }, [collection, fitQuery, products, query, search]);
  const filteredProducts = useMemo(() => sortProducts(filterProducts(baseProducts, filters), sort), [baseProducts, filters, sort]);
  const sourceSnapshot = products.some((product) => product.sourceImported);

  useEffect(() => {
    let current = true;
    getProducts().then((items) => { if (current) setProducts(items); }).catch((error: unknown) => { if (current) setLoadError(error instanceof Error ? error.message : 'Catalogue could not be loaded.'); }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    setFilters(emptyFilters);
    setSort('featured');
  }, [collection, query, fitQuery]);

  const title = search ? (query ? `Search: ${query}` : 'Search') : collectionInfo?.title ?? 'Shop all';
  useDocumentTitle(title);

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (filters.size !== null) activeChips.push({ key: 'size', label: `Size ${filters.size}`, clear: () => setFilters({ ...filters, size: null }) });
  if (filters.minPrice !== null) activeChips.push({ key: 'minPrice', label: `From ₹${filters.minPrice}`, clear: () => setFilters({ ...filters, minPrice: null }) });
  if (filters.maxPrice !== null) activeChips.push({ key: 'maxPrice', label: `To ₹${filters.maxPrice}`, clear: () => setFilters({ ...filters, maxPrice: null }) });
  filters.fits.forEach((fit) => activeChips.push({ key: `fit-${fit}`, label: fit.replace('-', ' '), clear: () => setFilters({ ...filters, fits: filters.fits.filter((item) => item !== fit) }) }));
  filters.colours.forEach((colour) => activeChips.push({ key: `colour-${colour}`, label: colour, clear: () => setFilters({ ...filters, colours: filters.colours.filter((item) => item !== colour) }) }));
  if (filters.availability !== 'all') activeChips.push({ key: 'availability', label: filters.availability === 'in-stock' ? 'In stock' : 'Out of stock', clear: () => setFilters({ ...filters, availability: 'all' }) });

  return (
    <div className="catalog-page">
      <Container>
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span>{search ? 'Search' : collectionInfo?.title ?? 'Shop'}</span></nav>
        <header className="catalog-heading"><p className="eyebrow">{search ? 'SEARCH THE CATALOGUE' : collectionInfo?.eyebrow ?? 'THE DENIM PROJECT / SHOP'}</p><h1>{title}</h1><p>{search ? query ? `Results for “${query}”` : 'Enter a term in search to find products.' : collectionInfo?.description ?? 'Explore the NAMeless Denim catalogue.'}</p></header>
        {sourceSnapshot && <p className="catalog-presentation-note">Official NAMeless catalogue snapshot captured 9 December 2026. Prices and source-listed sizes reflect that capture; live stock is not connected.</p>}
        <div className="catalog-toolbar"><p className="catalog-count" aria-live="polite">{loading ? 'Loading catalogue…' : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'}`}</p><div className="catalog-toolbar__controls"><CatalogFilters products={baseProducts} filters={filters} onChange={setFilters} onClear={() => setFilters(emptyFilters)} activeCount={activeChips.length} resultCount={filteredProducts.length} /><label className="catalog-sort">Sort <select value={sort} onChange={(event) => setSort(event.target.value as ProductSort)}><option value="featured">Featured</option><option value="price-ascending">Price: low to high</option><option value="price-descending">Price: high to low</option><option value="name-ascending">Name: A–Z</option>{baseProducts.some((product) => product.newArrivalDateVerification === 'verified' && product.newArrivalDate) && <option value="newest">Newest</option>}</select></label></div></div>
        {fitQuery && <div className="active-filters" aria-label="Active fit filter"><span className="filter-chip">{fitQuery.replace('-', ' ')} fit</span><Link className="active-filters__clear" to="/shop/">Clear fit</Link></div>}
        {activeChips.length > 0 && <div className="active-filters" aria-label="Active filters">{activeChips.map((chip) => <button type="button" key={chip.key} onClick={chip.clear}>{chip.label}<X size={13} aria-hidden="true" /></button>)}<button className="active-filters__clear" type="button" onClick={() => setFilters(emptyFilters)}>Clear all</button></div>}
        {loading ? <div className="catalog-empty" role="status"><p>Loading catalogue</p></div> : loadError ? <section className="catalog-empty" role="alert"><span className="eyebrow">CATALOGUE CONNECTION</span><h2>Product data is unavailable.</h2><p>{loadError} No local or account data was changed.</p></section> : filteredProducts.length > 0 ? <ProductGrid products={filteredProducts} /> : (
          <section className="catalog-empty" aria-live="polite">
            <span className="eyebrow">CATALOGUE STATUS</span>
            <h2>{products.length === 0 ? 'Approved product data is not available yet.' : baseProducts.length === 0 && search ? 'No matching products.' : 'No products match these filters.'}</h2>
            <p>{products.length === 0 ? 'No catalogue records were returned.' : search && query ? `Try another term instead of “${query}”.` : 'Change your filters or clear them to browse the collection.'}</p>
            {activeChips.length > 0 && <button className="underlined-link" type="button" onClick={() => setFilters(emptyFilters)}>Clear all filters <ArrowRight size={15} /></button>}
            {search && <Link className="underlined-link" to="/shop/">Browse all collections <ArrowRight size={15} /></Link>}
          </section>
        )}
      </Container>
    </div>
  );
}
