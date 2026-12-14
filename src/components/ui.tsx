import { memo, type ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { dismissToast } from '../store/uiSlice';
import { formatCurrency } from '../lib/utils';

/* ------------------------------------------------------------------ */
/* Stat card with sparkline + delta                                    */
/* ------------------------------------------------------------------ */

export const StatCard = memo(function StatCard({
  label,
  value,
  deltaPct,
  deltaLabel,
  sparkline,
  icon,
}: {
  label: string;
  value: string;
  deltaPct?: number | null;
  deltaLabel?: string;
  sparkline?: ReactNode;
  icon: ReactNode;
}) {
  const positive = (deltaPct ?? 0) >= 0;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">{icon}</span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        {deltaPct != null ? (
          <p className="text-xs font-medium">
            <span className={positive ? 'text-emerald-600' : 'text-rose-600'}>
              {positive ? '▲' : '▼'} {Math.abs(deltaPct)}%
            </span>{' '}
            <span className="text-slate-400">{deltaLabel ?? 'vs previous period'}</span>
          </p>
        ) : deltaLabel ? (
          <p className="text-xs font-medium text-slate-400">{deltaLabel}</p>
        ) : null}
        <div className="h-8 w-24 shrink-0">{sparkline}</div>
      </div>
    </div>
  );
});

export function Sparkline({ points, stroke }: { points: number[]; stroke: string }) {
  if (points.length < 2) return null;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const w = 96;
  const h = 32;
  const coords = points.map((p, i) => `${(i / (points.length - 1)) * w},${h - 3 - ((p - min) / range) * (h - 6)}`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full" aria-hidden="true" preserveAspectRatio="none">
      <polyline points={coords.join(' ')} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Badges                                                              */
/* ------------------------------------------------------------------ */

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  processing: 'bg-sky-50 text-sky-700 ring-sky-200',
  shipped: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  delivered: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[status] ?? 'bg-slate-50 text-slate-600 ring-slate-200'}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0)
    return <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">Out of stock</span>;
  if (stock < 10)
    return <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">Low stock · {stock} left</span>;
  return <span className="text-sm font-medium text-slate-700">{stock}</span>;
}

/* ------------------------------------------------------------------ */
/* Skeleton + empty + error states                                     */
/* ------------------------------------------------------------------ */

export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-hidden="true">
      <div className="skeleton-shimmer h-4 w-24 rounded" />
      <div className="skeleton-shimmer mt-3 h-7 w-32 rounded" />
      <div className="skeleton-shimmer mt-4 h-8 w-full rounded" />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-slate-100 px-5 py-4 last:border-0">
          <div className="skeleton-shimmer h-10 w-10 rounded-lg" />
          <div className="skeleton-shimmer h-4 flex-1 rounded" />
          <div className="skeleton-shimmer h-4 w-20 rounded" />
          <div className="skeleton-shimmer h-4 w-16 rounded" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-xl text-indigo-600" aria-hidden="true">
        ◇
      </span>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-6 py-12 text-center" role="alert">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-rose-600" aria-hidden="true">
        !
      </span>
      <h3 className="mt-4 text-base font-semibold text-rose-900">Something went wrong</h3>
      <p className="mt-1 max-w-md text-sm text-rose-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
      >
        Retry
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

export function Toasts() {
  const toasts = useAppSelector((s) => s.ui.toasts);
  const dispatch = useAppDispatch();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-80 flex-col gap-2" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-slide-up pointer-events-auto flex items-start gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-lg"
          role="status"
        >
          <span
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              toast.kind === 'success' ? 'bg-emerald-500' : toast.kind === 'error' ? 'bg-rose-500' : 'bg-sky-500'
            }`}
            aria-hidden="true"
          >
            {toast.kind === 'success' ? '✓' : toast.kind === 'error' ? '!' : 'i'}
          </span>
          <p className="flex-1">{toast.message}</p>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dispatch(dismissToast(toast.id))}
            className="text-slate-400 transition hover:text-white"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modal shell                                                         */
/* ------------------------------------------------------------------ */

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/50 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="animate-slide-up w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button type="button" aria-label="Close dialog" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
            ✕
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function formatMoney(value: number): string {
  return formatCurrency(value);
}
