import { memo } from 'react';
import { formatCurrency, formatDate } from '../lib/utils';
import type { Order, OrderStatus } from '../types';
import { StatusBadge } from './ui';

const STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export const OrdersTable = memo(function OrdersTable({
  orders,
  updatingId,
  onStatusChange,
}: {
  orders: Order[];
  updatingId: string | null;
  onStatusChange: (id: string, status: OrderStatus) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <th className="px-5 py-3 font-semibold">Order</th>
            <th className="px-5 py-3 font-semibold">Customer</th>
            <th className="px-5 py-3 font-semibold">Items</th>
            <th className="px-5 py-3 text-right font-semibold">Total</th>
            <th className="px-5 py-3 font-semibold">Channel</th>
            <th className="px-5 py-3 font-semibold">Date</th>
            <th className="px-5 py-3 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-slate-100 transition hover:bg-indigo-50/40 last:border-0">
              <td className="px-5 py-3 font-semibold text-slate-900">{order.id}</td>
              <td className="px-5 py-3">
                <p className="font-medium text-slate-900">{order.customer}</p>
                <p className="text-xs text-slate-400">{order.email}</p>
              </td>
              <td className="px-5 py-3 text-slate-600">
                {order.items.map((i) => `${i.qty} × ${i.name}`).join(', ')}
              </td>
              <td className="px-5 py-3 text-right font-semibold text-slate-900">{formatCurrency(order.total)}</td>
              <td className="px-5 py-3 text-slate-600">{order.channel}</td>
              <td className="px-5 py-3 text-slate-600">{formatDate(order.date)}</td>
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <StatusBadge status={order.status} />
                  <select
                    aria-label={`Change status of order ${order.id}`}
                    value={order.status}
                    disabled={updatingId === order.id}
                    onChange={(e) => onStatusChange(order.id, e.target.value as OrderStatus)}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:opacity-50"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
