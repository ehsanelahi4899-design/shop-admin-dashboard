import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES } from '../data/seed';
import { useAppDispatch, useAppSelector, useDebouncedValue } from '../hooks';
import { downloadCsv, filterProducts, paginate, productsToCsv, togglePageSelection } from '../lib/utils';
import { removeProducts } from '../store/productsSlice';
import { pushToast } from '../store/uiSlice';
import type { Category, Product, SortDir, SortKey } from '../types';
import ProductFormModal from '../components/ProductFormModal';
import { ProductsTable } from '../components/ProductsTable';
import { EmptyState, ErrorState, Modal, SkeletonTable } from '../components/ui';

const PAGE_SIZE = 8;

export default function ProductsPage() {
  const dispatch = useAppDispatch();
  const products = useAppSelector((s) => s.products.items);
  const status = useAppSelector((s) => s.products.status);
  const error = useAppSelector((s) => s.products.error);

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [sortKey, setSortKey] = useState<SortKey>('sold');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<Product | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const filtered = useMemo(
    () => filterProducts(products, { query: debouncedQuery, category, sortKey, sortDir }),
    [products, debouncedQuery, category, sortKey, sortDir],
  );
  const { pageItems, totalPages } = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page]);

  // Keep the page in range when filters shrink the list.
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  // The command palette (Ctrl+K → "Add a new product") opens this dialog.
  useEffect(() => {
    const open = () => setEditing(null);
    window.addEventListener('shopadmin:add-product', open);
    return () => window.removeEventListener('shopadmin:add-product', open);
  }, []);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (checked: boolean) => {
    setSelected((prev) => togglePageSelection(prev, pageItems.map((p) => p.id), checked));
  };

  const exportCsv = () => {
    downloadCsv('products.csv', productsToCsv(filtered));
    dispatch(pushToast('success', `Exported ${filtered.length} products to CSV.`));
  };

  const confirmDelete = async (ids: string[], label: string) => {
    try {
      await dispatch(removeProducts(ids)).unwrap();
      dispatch(pushToast('success', `${label} deleted.`));
      setSelected(new Set());
    } catch {
      dispatch(pushToast('error', 'Could not delete. Please try again.'));
    }
  };

  const onBulkDelete = async () => {
    if (selected.size === 0) return;
    setBulkDeleting(true);
    await confirmDelete([...selected], `${selected.size} product${selected.size > 1 ? 's' : ''}`);
    setBulkDeleting(false);
  };

  if (status === 'failed') {
    return <ErrorState message={error ?? 'Could not load products.'} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Products</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {filtered.length} of {products.length} products
            {selected.size > 0 && ` · ${selected.size} selected`}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={exportCsv} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            + Add product
          </button>
        </div>
      </div>

      {selected.size > 0 && (
        <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5" role="status">
          <p className="text-sm font-medium text-indigo-900">
            {selected.size} product{selected.size > 1 ? 's' : ''} selected
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setSelected(new Set())} className="rounded-lg px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100">
              Clear
            </button>
            <button
              type="button"
              onClick={onBulkDelete}
              disabled={bulkDeleting}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {bulkDeleting ? 'Deleting…' : `Delete ${selected.size}`}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true">
            ⌕
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or SKU…"
            aria-label="Search products"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <label className="sr-only" htmlFor="category-filter">
          Filter by category
        </label>
        <select
          id="category-filter"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value as Category | 'All');
            setPage(1);
          }}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        >
          <option value="All">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="sort-select">
          Sort products
        </label>
        <select
          id="sort-select"
          value={`${sortKey}:${sortDir}`}
          onChange={(e) => {
            const [key, dir] = e.target.value.split(':') as [SortKey, SortDir];
            setSortKey(key);
            setSortDir(dir);
          }}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        >
          <option value="sold:desc">Best selling</option>
          <option value="price:asc">Price: low to high</option>
          <option value="price:desc">Price: high to low</option>
          <option value="name:asc">Name: A to Z</option>
          <option value="stock:asc">Stock: low to high</option>
          <option value="createdAt:desc">Newest first</option>
        </select>
      </div>

      {status === 'loading' ? (
        <SkeletonTable rows={8} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={query || category !== 'All' ? 'No products match your filters' : 'No products yet'}
          body={
            query || category !== 'All'
              ? 'Try a different search term or clear the category filter to see more products.'
              : 'Add your first product to start building the catalogue.'
          }
          action={
            query || category !== 'All' ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Add a product
              </button>
            )
          }
        />
      ) : (
        <>
          <ProductsTable
            products={pageItems}
            selected={selected}
            onToggleSelect={toggleSelect}
            onToggleSelectAll={toggleSelectAll}
            onEdit={(p) => setEditing(p)}
            onDelete={(p) => setDeleting(p)}
          />
          <div className="flex items-center justify-between text-sm text-slate-500">
            <p>
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {editing !== undefined && <ProductFormModal product={editing} onClose={() => setEditing(undefined)} />}

      {deleting && (
        <Modal title="Delete product" onClose={() => setDeleting(null)}>
          <p className="text-sm text-slate-600">
            Are you sure you want to delete <strong className="text-slate-900">“{deleting.name}”</strong>? This can’t be undone.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setDeleting(null)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                await confirmDelete([deleting.id], `"${deleting.name}"`);
                setDeleting(null);
              }}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
