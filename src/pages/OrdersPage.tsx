import { useEffect, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector, useDebouncedValue } from '../hooks';
import { filterOrders, paginate } from '../lib/utils';
import { changeOrderStatus } from '../store/ordersSlice';
import { pushToast } from '../store/uiSlice';
import type { OrderStatus } from '../types';
import { OrdersTable } from '../components/OrdersTable';
import { EmptyState, ErrorState, SkeletonTable } from '../components/ui';

const PAGE_SIZE = 8;
const TABS: { key: OrderStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All orders' },
  { key: 'pending', label: 'Pending' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function OrdersPage() {
  const dispatch = useAppDispatch();
  const orders = useAppSelector((s) => s.orders.items);
  const status = useAppSelector((s) => s.orders.status);
  const error = useAppSelector((s) => s.orders.error);
  const updatingId = useAppSelector((s) => s.orders.updatingId);

  const [tab, setTab] = useState<OrderStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => filterOrders(orders, tab, debouncedQuery), [orders, tab, debouncedQuery]);
  const { pageItems, totalPages } = useMemo(() => paginate(filtered, page, PAGE_SIZE), [filtered, page]);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of orders) map.set(o.status, (map.get(o.status) ?? 0) + 1);
    return map;
  }, [orders]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const onStatusChange = async (id: string, next: OrderStatus) => {
    try {
      await dispatch(changeOrderStatus({ id, status: next })).unwrap();
      dispatch(pushToast('success', `Order ${id} moved to ${next}.`));
    } catch {
      dispatch(pushToast('error', `Could not update order ${id}. Please try again.`));
    }
  };

  if (status === 'failed') {
    return <ErrorState message={error ?? 'Could not load orders.'} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Orders</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          {filtered.length} of {orders.length} orders · change a status from the table and it saves instantly.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter orders by status">
        {TABS.map((t) => {
          const count = t.key === 'all' ? orders.length : counts.get(t.key) ?? 0;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => {
                setTab(t.key);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                tab === t.key ? 'bg-slate-900 text-white shadow-sm' : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label} <span className={tab === t.key ? 'text-slate-300' : 'text-slate-400'}>({count})</span>
            </button>
          );
        })}
      </div>

      <div className="relative max-w-md">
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
          placeholder="Search by order ID, customer or email…"
          aria-label="Search orders"
          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {status === 'loading' ? (
        <SkeletonTable rows={8} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No orders here"
          body="No orders match this filter. Try another status tab or clear your search."
          action={
            <button
              type="button"
              onClick={() => {
                setTab('all');
                setQuery('');
              }}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Show all orders
            </button>
          }
        />
      ) : (
        <>
          <OrdersTable orders={pageItems} updatingId={updatingId} onStatusChange={onStatusChange} />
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
    </div>
  );
}
