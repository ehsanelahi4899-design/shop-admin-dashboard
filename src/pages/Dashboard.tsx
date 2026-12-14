import { useCallback, useMemo, useState } from 'react';
import { fetchSales } from '../lib/api';
import { computeDashboardStats, formatCurrency, formatNumber, revenueByCategory } from '../lib/utils';
import { useAppDispatch, useAppSelector, useAsync } from '../hooks';
import { CategoryDonut, SalesChart } from '../components/charts';
import { EmptyState, ErrorState, SkeletonCard, SkeletonTable, Sparkline, StatCard, StatusBadge } from '../components/ui';
import { formatDate } from '../lib/utils';
import { fetchProducts } from '../store/productsSlice';

const RANGES = [7, 30, 90] as const;

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const products = useAppSelector((s) => s.products.items);
  const productsStatus = useAppSelector((s) => s.products.status);
  const productsError = useAppSelector((s) => s.products.error);
  const orders = useAppSelector((s) => s.orders.items);
  const [rangeDays, setRangeDays] = useState<(typeof RANGES)[number]>(30);
  const { data: sales, loading, error, reload } = useAsync(fetchSales);

  // Products and sales load in parallel with independent latency, so the
  // product list is often still empty when the sales figures arrive.
  // Treat "not loaded yet" as loading — never as "no products / no sales".
  const productsLoading = productsStatus === 'idle' || productsStatus === 'loading';
  const retryProducts = useCallback(() => dispatch(fetchProducts()), [dispatch]);

  const stats = useMemo(
    () => (sales ? computeDashboardStats(sales, products, rangeDays) : null),
    [sales, products, rangeDays],
  );
  const chartData = useMemo(() => (sales ? sales.slice(-rangeDays) : []), [sales, rangeDays]);
  const categoryData = useMemo(() => revenueByCategory(products), [products]);
  const sparkPoints = useMemo(() => chartData.map((d) => d.revenue), [chartData]);
  const orderSparkPoints = useMemo(() => chartData.map((d) => d.orders), [chartData]);

  const loadingState = loading || productsStatus === 'loading';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Good morning, Ehsan</h1>
          <p className="mt-0.5 text-sm text-slate-500">Here’s what’s happening across your store today.</p>
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm" role="group" aria-label="Sales date range">
          {RANGES.map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={rangeDays === days}
              onClick={() => setRangeDays(days)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                rangeDays === days ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {days} days
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loadingState || !stats ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Revenue"
            value={formatCurrency(stats.revenue)}
            deltaPct={stats.revenueDeltaPct}
            deltaLabel={stats.revenueDeltaPct === null ? 'no previous period to compare' : undefined}
            sparkline={<Sparkline points={sparkPoints} stroke="#6366f1" />}
            icon={<span aria-hidden="true">€</span>}
          />
          <StatCard
            label="Orders"
            value={formatNumber(stats.orders)}
            deltaPct={stats.ordersDeltaPct}
            deltaLabel={stats.ordersDeltaPct === null ? 'no previous period to compare' : undefined}
            sparkline={<Sparkline points={orderSparkPoints} stroke="#0ea5e9" />}
            icon={<span aria-hidden="true">▦</span>}
          />
          <StatCard
            label="Avg. order value"
            value={formatCurrency(stats.avgOrderValue)}
            deltaLabel="per order"
            sparkline={<Sparkline points={sparkPoints.map((v, i) => (orderSparkPoints[i] ? v / orderSparkPoints[i] : 0))} stroke="#10b981" />}
            icon={<span aria-hidden="true">◈</span>}
          />
          <StatCard
            label="Low stock items"
            value={String(stats.lowStockCount)}
            deltaLabel="below 10 units"
            sparkline={<Sparkline points={products.map((p) => p.stock)} stroke="#f59e0b" />}
            icon={<span aria-hidden="true">!</span>}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2" aria-label="Revenue trend">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Revenue trend</h2>
              <p className="text-xs text-slate-500">Daily revenue for the last {rangeDays} days</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">Live data</span>
          </div>
          {loading ? (
            <div className="skeleton-shimmer h-72 w-full rounded-xl" aria-hidden="true" />
          ) : (
            <SalesChart data={chartData} />
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-label="Revenue by category">
          <h2 className="text-base font-semibold text-slate-900">Revenue by category</h2>
          <p className="mb-4 text-xs text-slate-500">Where the money comes from</p>
          {productsLoading ? (
            <div className="skeleton-shimmer h-48 w-full rounded-xl" aria-hidden="true" />
          ) : productsError ? (
            <ErrorState message={productsError} onRetry={retryProducts} />
          ) : categoryData.length === 0 ? (
            <EmptyState title="No sales yet" body="Category revenue will appear here once products start selling." />
          ) : (
            <CategoryDonut data={categoryData} />
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2" aria-label="Recent orders">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent orders</h2>
            <span className="text-xs font-medium text-slate-400">{orders.length} total</span>
          </div>
          {productsStatus === 'loading' ? (
            <SkeletonTable rows={4} />
          ) : orders.length === 0 ? (
            <EmptyState title="No orders yet" body="New orders will show up here as soon as customers check out." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                    <th className="py-2 pr-4 font-semibold">Order</th>
                    <th className="py-2 pr-4 font-semibold">Customer</th>
                    <th className="py-2 pr-4 font-semibold">Date</th>
                    <th className="py-2 pr-4 text-right font-semibold">Total</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="border-b border-slate-50 last:border-0">
                      <td className="py-3 pr-4 font-semibold text-slate-900">{order.id}</td>
                      <td className="py-3 pr-4 text-slate-600">{order.customer}</td>
                      <td className="py-3 pr-4 text-slate-600">{formatDate(order.date)}</td>
                      <td className="py-3 pr-4 text-right font-semibold text-slate-900">{formatCurrency(order.total)}</td>
                      <td className="py-3">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-label="Top products">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Top sellers</h2>
          {productsLoading || !stats ? (
            <div className="skeleton-shimmer h-40 w-full rounded-xl" aria-hidden="true" />
          ) : productsError ? (
            <ErrorState message={productsError} onRetry={retryProducts} />
          ) : stats.topProducts.length === 0 ? (
            <EmptyState title="No top sellers yet" body="Products will appear here once they start selling." />
          ) : (
            <ol className="space-y-3">
              {stats.topProducts.map((product, i) => (
                <li key={product.id} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-400">{product.sold} sold · ★ {product.rating.toFixed(1)}</p>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">{formatCurrency(product.price * product.sold)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
