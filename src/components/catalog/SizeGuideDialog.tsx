import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Product } from '../../types';

export function SizeGuideDialog({ product, open, onClose }: { product: Product; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  const guide = product.sizeGuide?.verification === 'verified' ? product.sizeGuide : null;
  return (
    <dialog ref={ref} className="size-guide-dialog" aria-labelledby="size-guide-title" onClose={onClose} onClick={(event) => { if (event.target === ref.current) onClose(); }}>
      <button className="dialog-close" type="button" aria-label="Close size guide" onClick={onClose}><X size={19} /></button>
      <p className="eyebrow">SIZE INFORMATION</p><h2 id="size-guide-title">Size guide</h2>
      {guide ? <div className="size-guide-table-wrap"><table><thead><tr><th>Waist</th>{guide.columns.map((column) => <th key={column}>{column} ({guide.unit})</th>)}</tr></thead><tbody>{guide.rows.map((row) => <tr key={row.size}><th>{row.size}</th>{row.measurements.map((value, index) => <td key={`${row.size}-${index}`}>{value}</td>)}</tr>)}</tbody></table></div> : <p className="size-guide-pending">An approved measurement chart for this product has not been provided yet.</p>}
    </dialog>
  );
}
