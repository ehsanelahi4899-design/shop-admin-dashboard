import { memo } from 'react';
import { CATEGORY_COLOURS } from '../data/seed';
import { formatCurrency } from '../lib/utils';
import type { Product } from '../types';
import { StockBadge } from './ui';

export const ProductsTable = memo(function ProductsTable({
  products,
  selected,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onDelete,
}: {
  products: Product[];
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: (checked: boolean) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}) {
  const allSelected = products.length > 0 && products.every((p) => selected.has(p.id));
  const someSelected = products.some((p) => selected.has(p.id)) && !allSelected;

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                aria-label="Select all products on this page"
                checked={allSelected}
                ref={(el) => {
                  if (el) el.indeterminate = someSelected;
                }}
                onChange={(e) => onToggleSelectAll(e.target.checked)}
                className="h-4 w-4 accent-indigo-600"
              />
            </th>
            <th className="px-4 py-3 font-semibold">Product</th>
            <th className="px-4 py-3 font-semibold">Category</th>
            <th className="px-4 py-3 text-right font-semibold">Price</th>
            <th className="px-4 py-3 font-semibold">Stock</th>
            <th className="px-4 py-3 text-right font-semibold">Sold</th>
            <th className="px-4 py-3 text-right font-semibold">Rating</th>
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className={`border-b border-slate-100 transition hover:bg-indigo-50/40 last:border-0 ${selected.has(product.id) ? 'bg-indigo-50/60' : ''}`}>
              <td className="px-4 py-3">
                <input
                  type="checkbox"
                  aria-label={`Select ${product.name}`}
                  checked={selected.has(product.id)}
                  onChange={() => onToggleSelect(product.id)}
                  className="h-4 w-4 accent-indigo-600"
                />
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
                    style={{ background: CATEGORY_COLOURS[product.category] }}
                    aria-hidden="true"
                  >
                    {product.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-400">{product.sku}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">{product.category}</span>
              </td>
              <td className="px-4 py-3 text-right font-semibold text-slate-900">{formatCurrency(product.price)}</td>
              <td className="px-4 py-3">
                <StockBadge stock={product.stock} />
              </td>
              <td className="px-4 py-3 text-right text-slate-600">{product.sold}</td>
              <td className="px-4 py-3 text-right text-slate-600">★ {product.rating.toFixed(1)}</td>
              <td className="px-4 py-3 text-right">
                <button type="button" onClick={() => onEdit(product)} className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50">
                  Edit
                </button>
                <button type="button" onClick={() => onDelete(product)} className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
