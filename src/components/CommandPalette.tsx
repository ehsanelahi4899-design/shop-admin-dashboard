import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { setPaletteOpen } from '../store/uiSlice';
import type { Page } from '../App';

export interface PaletteAction {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

/**
 * Global command palette (Ctrl/⌘ + K).
 * Keyboard navigable: ArrowUp/ArrowDown to move, Enter to run, Esc to close.
 * Searches products and exposes common actions.
 */
export default function CommandPalette({ onNavigate, onAddProduct, onExportCsv }: { onNavigate: (page: Page) => void; onAddProduct: () => void; onExportCsv: () => void }) {
  const open = useAppSelector((s) => s.ui.paletteOpen);
  const products = useAppSelector((s) => s.products.items);
  const dispatch = useAppDispatch();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const close = () => dispatch(setPaletteOpen(false));

  const actions: PaletteAction[] = useMemo(
    () => [
      { id: 'nav-dashboard', label: 'Go to Dashboard', hint: 'Page', run: () => onNavigate('dashboard') },
      { id: 'nav-products', label: 'Go to Products', hint: 'Page', run: () => onNavigate('products') },
      { id: 'nav-orders', label: 'Go to Orders', hint: 'Page', run: () => onNavigate('orders') },
      { id: 'add-product', label: 'Add a new product', hint: 'Action', run: onAddProduct },
      { id: 'export-csv', label: 'Export products to CSV', hint: 'Action', run: onExportCsv },
    ],
    [onNavigate, onAddProduct, onExportCsv],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedActions = actions.filter((a) => a.label.toLowerCase().includes(q));
    const matchedProducts =
      q.length === 0
        ? []
        : products
            .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
            .slice(0, 5)
            .map((p) => ({ id: `product-${p.id}`, label: `${p.name} · ${p.sku}`, hint: 'Product', run: () => onNavigate('products') }));
    return [...matchedActions, ...matchedProducts];
  }, [query, actions, products]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [results.length]);

  if (!open) return null;

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = results[activeIndex];
      if (item) {
        close();
        item.run();
      }
    } else if (event.key === 'Escape') {
      close();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 pt-24 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Command palette" onClick={close}>
      <div className="animate-slide-up w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()} onKeyDown={onKeyDown}>
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
          <span className="text-slate-400" aria-hidden="true">⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products or type a command…"
            aria-label="Search products or commands"
            className="flex-1 text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
          <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">ESC</kbd>
        </div>
        {results.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">No results for “{query}”. Try a product name, SKU, or a page.</p>
        ) : (
          <ul ref={listRef} role="listbox" aria-label="Commands and products" className="max-h-80 overflow-y-auto py-2">
            {results.map((item, index) => (
              <li key={item.id} role="option" aria-selected={index === activeIndex}>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    item.run();
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition ${index === activeIndex ? 'bg-indigo-50 text-indigo-900' : 'text-slate-700'}`}
                >
                  <span className="flex-1 font-medium">{item.label}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">{item.hint}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-center gap-4 border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
          <span>↑↓ to navigate</span>
          <span>↵ to select</span>
          <span>esc to close</span>
        </div>
      </div>
    </div>
  );
}
