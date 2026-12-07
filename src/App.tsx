import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import CommandPalette from './components/CommandPalette';
import { SkeletonCard, SkeletonTable, Toasts } from './components/ui';
import { useAppDispatch, useKeyboardShortcut } from './hooks';
import { downloadCsv, productsToCsv } from './lib/utils';
import { fetchOrders } from './store/ordersSlice';
import { fetchProducts } from './store/productsSlice';
import { pushToast, setPaletteOpen } from './store/uiSlice';
import { store } from './store';

export type Page = 'dashboard' | 'products' | 'orders';

/** Code-split pages — each route loads on demand, not in the initial bundle. */
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));

const NAV: { key: Page; label: string; icon: string }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: '▦' },
  { key: 'products', label: 'Products', icon: '▣' },
  { key: 'orders', label: 'Orders', icon: '▤' },
];

function PageFallback() {
  return (
    <div className="space-y-6" aria-label="Loading page">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
      <SkeletonTable rows={5} />
    </div>
  );
}

function Shell() {
  const dispatch = useAppDispatch();
  const [page, setPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Initial data load — products and orders come from the mock API layer.
  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchOrders());
  }, [dispatch]);

  const openPalette = useCallback(() => dispatch(setPaletteOpen(true)), [dispatch]);
  useKeyboardShortcut('k', openPalette, { ctrlOrCmd: true });

  // Close the palette with Escape when it is not focused (the palette handles its own Esc too).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const exportCsv = useCallback(() => {
    const products = store.getState().products.items;
    downloadCsv('products.csv', productsToCsv(products));
    dispatch(pushToast('success', `Exported ${products.length} products to CSV.`));
  }, [dispatch]);

  const navigate = useCallback((next: Page) => {
    setPage(next);
    setSidebarOpen(false);
  }, []);

  const sidebar = (
    <div className="flex h-full flex-col bg-ink-950 text-slate-300">
      <div className="flex items-center gap-3 px-5 pb-6 pt-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white" aria-hidden="true">
          S
        </span>
        <div>
          <p className="text-base font-bold leading-tight text-white">ShopAdmin</p>
          <p className="text-xs text-slate-400">E-commerce control centre</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Main navigation">
        {NAV.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-current={page === item.key ? 'page' : undefined}
            onClick={() => navigate(item.key)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              page === item.key ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span className="text-base" aria-hidden="true">
              {item.icon}
            </span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={openPalette}
          className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/10"
        >
          <span>Search…</span>
          <kbd className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 text-[11px] font-semibold">Ctrl K</kbd>
        </button>
        <div className="mt-4 flex items-center gap-3 px-1">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500 text-sm font-bold text-white" aria-hidden="true">
            EE
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">Ehsan Elahi</p>
            <p className="truncate text-xs text-slate-400">Store admin</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f6f7fb]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-64">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 lg:hidden"
            >
              ☰
            </button>
            <p className="text-sm font-semibold text-slate-900">
              {page === 'dashboard' ? 'Dashboard' : page === 'products' ? 'Products' : 'Orders'}
            </p>
            <div className="flex-1" />
            <button
              type="button"
              onClick={openPalette}
              className="hidden items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-500 shadow-sm transition hover:bg-slate-50 sm:flex"
              aria-label="Open command palette"
            >
              <span aria-hidden="true">⌕</span>
              <span>Search products, actions…</span>
              <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">Ctrl K</kbd>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Suspense fallback={<PageFallback />}>
            {page === 'dashboard' && <Dashboard />}
            {page === 'products' && <ProductsPage />}
            {page === 'orders' && <OrdersPage />}
          </Suspense>
        </main>

        <footer className="border-t border-slate-200 px-6 py-4 text-center text-xs text-slate-400">
          ShopAdmin demo — data is served by a simulated API with realistic latency and persisted to localStorage.
        </footer>
      </div>

      <CommandPalette
        onNavigate={navigate}
        onAddProduct={() => {
          navigate('products');
          // ProductsPage listens for this and opens the add-product dialog.
          window.dispatchEvent(new CustomEvent('shopadmin:add-product'));
        }}
        onExportCsv={exportCsv}
      />
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <Shell />
    </Provider>
  );
}
