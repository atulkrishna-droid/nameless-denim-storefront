import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { FitAttribute, Product, ProductFilters } from '../../types';
import { getCatalogueFitOptions, getCatalogueSizes, getPriceBounds, getVerifiedColours } from '../../services/catalog';

interface CatalogFiltersProps {
  products: Product[];
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
  onClear: () => void;
  activeCount: number;
  resultCount: number;
}

export function CatalogFilters({ products, filters, onChange, onClear, activeCount, resultCount }: CatalogFiltersProps) {
  const [open, setOpen] = useState(false);
  return <CatalogFilterPanel products={products} filters={filters} onChange={onChange} onClear={onClear} activeCount={activeCount} resultCount={resultCount} open={open} setOpen={setOpen} />;
}

function CatalogFilterPanel({ products, filters, onChange, onClear, activeCount, resultCount, open, setOpen }: CatalogFiltersProps & { open: boolean; setOpen: (value: boolean) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sizes = getCatalogueSizes(products);
  const fits = getCatalogueFitOptions(products);
  const colours = getVerifiedColours(products);
  const bounds = getPriceBounds(products);
  const stockDataAvailable = products.some((product) => product.variants.some((variant) => variant.verification === 'verified' && variant.stock !== 'unknown'));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const setFit = (fit: FitAttribute, checked: boolean) => onChange({ ...filters, fits: checked ? [...filters.fits, fit] : filters.fits.filter((item) => item !== fit) });
  const setColour = (colour: string, checked: boolean) => onChange({ ...filters, colours: checked ? [...filters.colours, colour] : filters.colours.filter((item) => item !== colour) });

  return (
    <>
      <button className="catalog-filter-trigger" type="button" onClick={() => setOpen(true)} aria-haspopup="dialog"><SlidersHorizontal size={16} /> Filters {activeCount > 0 && <span>{activeCount}</span>}</button>
      <dialog ref={dialogRef} className="filter-dialog" aria-labelledby="filter-dialog-title" onClose={() => setOpen(false)} onClick={(event) => { if (event.target === dialogRef.current) setOpen(false); }}>
        <div className="filter-dialog__header"><div><p className="eyebrow">REFINE THE EDIT</p><h2 id="filter-dialog-title">Filters</h2></div><button className="dialog-close" type="button" aria-label="Close filters" onClick={() => setOpen(false)}><X size={19} /></button></div>
        <div className="filter-dialog__body">
          {products.length === 0 && <p className="filter-empty-note">There are no source products in this edit.</p>}
          <FilterGroup title="Size">{sizes.length ? <><div className="filter-size-options">{sizes.map((size) => <button type="button" key={size} aria-pressed={filters.size === size} className={filters.size === size ? 'filter-size is-selected' : 'filter-size'} onClick={() => onChange({ ...filters, size: filters.size === size ? null : size })}>{size}</button>)}</div>{products.some((product) => product.sourceImported) && <p className="filter-unavailable">Source-listed waist sizes; live stock is not checked.</p>}</> : <p className="filter-unavailable">Size options are not listed for this edit.</p>}</FilterGroup>
          <FilterGroup title="Price" count={bounds ? `₹${bounds.min}–₹${bounds.max}` : undefined}>{bounds ? <div className="filter-price-range"><label>Min <input type="number" min={bounds.min} max={bounds.max} value={filters.minPrice ?? bounds.min} onChange={(event) => onChange({ ...filters, minPrice: event.target.value ? Number(event.target.value) : null })} /></label><label>Max <input type="number" min={bounds.min} max={bounds.max} value={filters.maxPrice ?? bounds.max} onChange={(event) => onChange({ ...filters, maxPrice: event.target.value ? Number(event.target.value) : null })} /></label></div> : <p className="filter-unavailable">Price options unavailable</p>}</FilterGroup>
          <FilterGroup title="Fit">{fits.length ? <div className="filter-check-list">{fits.map((fit) => <label key={fit}><input type="checkbox" checked={filters.fits.includes(fit)} onChange={(event) => setFit(fit, event.target.checked)} />{fit.replace('-', ' ')}</label>)}</div> : <p className="filter-unavailable">Fit options are not listed for this edit.</p>}</FilterGroup>
          <FilterGroup title="Colour">{colours.length ? <div className="filter-check-list">{colours.map((colour) => <label key={colour}><input type="checkbox" checked={filters.colours.includes(colour)} onChange={(event) => setColour(colour, event.target.checked)} />{colour}</label>)}</div> : <p className="filter-unavailable">Verified colour options unavailable</p>}</FilterGroup>
          <FilterGroup title="Availability">{stockDataAvailable ? <select aria-label="Availability" value={filters.availability} onChange={(event) => onChange({ ...filters, availability: event.target.value as ProductFilters['availability'] })}><option value="all">All availability</option><option value="in-stock">In stock</option><option value="out-of-stock">Out of stock</option></select> : <p className="filter-unavailable">Verified stock information unavailable</p>}</FilterGroup>
        </div>
        <div className="filter-dialog__footer"><button className="filter-clear" type="button" onClick={onClear}>Clear all</button><button className="button button--primary" type="button" onClick={() => setOpen(false)}>Apply filters · {resultCount} products</button></div>
      </dialog>
    </>
  );
}

function FilterGroup({ title, count, children }: { title: string; count?: string; children: ReactNode }) {
  return <section className="filter-group"><h3>{title}{count && <span>{count}</span>}</h3>{children}</section>;
}
