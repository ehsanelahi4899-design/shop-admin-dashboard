import { memo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CATEGORY_COLOURS } from '../data/seed';
import { formatCurrency, formatNumber } from '../lib/utils';
import type { DaySales } from '../types';

/** Revenue trend — re-renders only when the filtered series changes. */
export const SalesChart = memo(function SalesChart({ data }: { data: DaySales[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(value: string) => value.slice(5)}
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickLine={false}
            axisLine={false}
            interval={Math.max(0, Math.floor(data.length / 8) - 1)}
          />
          <YAxis tickFormatter={(v: number) => `€${formatNumber(v)}`} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} width={64} />
          <Tooltip
            formatter={(value) => [formatCurrency(Number(value)), 'Revenue']}
            labelFormatter={(label: React.ReactNode) => new Date(`${String(label)}T00:00:00`).toLocaleDateString('en-IE', { weekday: 'short', day: 'numeric', month: 'short' })}
            contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13, boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }}
          />
          <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} fill="url(#revenueFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});

export interface CategorySlice {
  name: string;
  value: number;
}

/** Revenue share by category donut with a centre total. */
export const CategoryDonut = memo(function CategoryDonut({ data }: { data: CategorySlice[] }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-48 w-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={2} strokeWidth={0}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={CATEGORY_COLOURS[entry.name as keyof typeof CATEGORY_COLOURS] ?? '#94a3b8'} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => formatCurrency(Number(value))} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-slate-900">{formatCurrency(total)}</span>
          <span className="text-xs text-slate-500">total revenue</span>
        </div>
      </div>
      <ul className="w-full space-y-2">
        {data.map((entry) => (
          <li key={entry.name} className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 rounded-sm" style={{ background: CATEGORY_COLOURS[entry.name as keyof typeof CATEGORY_COLOURS] ?? '#94a3b8' }} aria-hidden="true" />
            <span className="flex-1 font-medium text-slate-700">{entry.name}</span>
            <span className="font-semibold text-slate-900">{formatCurrency(entry.value)}</span>
            <span className="w-12 text-right text-xs text-slate-400">{total ? Math.round((entry.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
});
