import type { Category, DaySales, Order, Product, ProductFilters, SortDir, SortKey } from '../types';

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

export const formatCurrency = (value: number): string =>
  new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(value);

export const formatNumber = (value: number): string => new Intl.NumberFormat('en-IE').format(value);

export const formatDate = (iso: string): string =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' });

/* ------------------------------------------------------------------ */
/* Product filtering / sorting / pagination (pure, unit-tested)        */
/* ------------------------------------------------------------------ */

export function filterProducts(products: Product[], filters: ProductFilters): Product[] {
  const query = filters.query.trim().toLowerCase();
  const matched = products.filter((p) => {
    const matchesQuery =
      query.length === 0 ||
      p.name.toLowerCase().includes(query) ||
      p.sku.toLowerCase().includes(query);
    const matchesCategory = filters.category === 'All' || p.category === filters.category;
    return matchesQuery && matchesCategory;
  });
  return sortProducts(matched, filters.sortKey, filters.sortDir);
}

export function sortProducts(products: Product[], key: SortKey, dir: SortDir): Product[] {
  const sorted = [...products];
  const factor = dir === 'asc' ? 1 : -1;
  sorted.sort((a, b) => {
    const av = a[key];
    const bv = b[key];
    if (typeof av === 'string' && typeof bv === 'string') return av.localeCompare(bv) * factor;
    return (Number(av) - Number(bv)) * factor;
  });
  return sorted;
}

export function paginate<T>(items: T[], page: number, pageSize: number): { pageItems: T[]; totalPages: number } {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return { pageItems: items.slice(start, start + pageSize), totalPages };
}

/**
 * Apply the table header checkbox to the current page only. Selections made
 * on other pages must survive — checking "select all" here adds this page to
 * them, and unchecking removes only this page.
 */
export function togglePageSelection(selected: ReadonlySet<string>, pageIds: string[], checked: boolean): Set<string> {
  const next = new Set(selected);
  for (const id of pageIds) {
    if (checked) next.add(id);
    else next.delete(id);
  }
  return next;
}

/* ------------------------------------------------------------------ */
/* Dashboard calculations                                              */
/* ------------------------------------------------------------------ */

export interface DashboardStats {
  revenue: number;
  /** Null when there is no full previous period to compare against. */
  revenueDeltaPct: number | null;
  orders: number;
  ordersDeltaPct: number | null;
  avgOrderValue: number;
  lowStockCount: number;
  topProducts: Product[];
}

function pctChange(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function computeDashboardStats(sales: DaySales[], products: Product[], rangeDays: number): DashboardStats {
  const current = sales.slice(-rangeDays);
  const previous = sales.slice(-rangeDays * 2, -rangeDays);
  const revenue = current.reduce((sum, d) => sum + d.revenue, 0);
  const prevRevenue = previous.reduce((sum, d) => sum + d.revenue, 0);
  const orderCount = current.reduce((sum, d) => sum + d.orders, 0);
  const prevOrderCount = previous.reduce((sum, d) => sum + d.orders, 0);
  // A delta needs a previous period of the same length. The 90-day view
  // covers the whole sales series, so comparing it against the (empty)
  // period before would invent a "+100% vs previous period" that never
  // happened — report no delta instead.
  const hasPreviousPeriod = previous.length === rangeDays;
  return {
    revenue,
    revenueDeltaPct: hasPreviousPeriod ? pctChange(revenue, prevRevenue) : null,
    orders: orderCount,
    ordersDeltaPct: hasPreviousPeriod ? pctChange(orderCount, prevOrderCount) : null,
    avgOrderValue: orderCount === 0 ? 0 : revenue / orderCount,
    lowStockCount: products.filter((p) => p.stock < 10).length,
    topProducts: [...products].sort((a, b) => b.sold - a.sold).slice(0, 5),
  };
}

export function revenueByCategory(products: Product[]): { name: Category; value: number }[] {
  const totals = new Map<Category, number>();
  for (const p of products) {
    totals.set(p.category, (totals.get(p.category) ?? 0) + p.price * p.sold);
  }
  return [...totals.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    // A category only counts once it has actually earned revenue — otherwise
    // a shelf of unsold products would render an empty (all-zero) donut.
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value);
}

export function orderTotal(order: Order): number {
  return order.items.reduce((sum, item) => sum + item.qty * item.price, 0);
}

export function filterOrders(orders: Order[], status: Order['status'] | 'all', query: string): Order[] {
  const q = query.trim().toLowerCase();
  return orders.filter((o) => {
    const matchesStatus = status === 'all' || o.status === status;
    const matchesQuery =
      q.length === 0 || o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q) || o.email.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
}

/* ------------------------------------------------------------------ */
/* CSV export                                                          */
/* ------------------------------------------------------------------ */

export function productsToCsv(products: Product[]): string {
  const header = 'SKU,Name,Category,Price (EUR),Stock,Rating,Units Sold';
  const escape = (value: string) => {
    // A leading =, +, - or @ would be run as a formula when the export is
    // opened in a spreadsheet, so neutralise it with a leading apostrophe
    // (spreadsheets hide the apostrophe and show the text as typed).
    const safe = /^[=+\-@\t\r]/.test(value.trimStart()) ? `'${value}` : value;
    // Quote anything that would break the row structure — commas and quotes,
    // but also line breaks inside a product name.
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const rows = products.map((p) =>
    [escape(p.sku), escape(p.name), escape(p.category), p.price.toFixed(2), String(p.stock), String(p.rating), String(p.sold)].join(','),
  );
  return [header, ...rows].join('\n');
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/* ------------------------------------------------------------------ */
/* Product form validation                                             */
/* ------------------------------------------------------------------ */

export interface ProductFormValues {
  name: string;
  sku: string;
  category: Category | '';
  price: string;
  stock: string;
}

export type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

export function validateProductForm(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {};
  if (values.name.trim().length < 3) errors.name = 'Name must be at least 3 characters.';
  if (!/^[A-Za-z]{2}-\d{4}$/.test(values.sku.trim())) errors.sku = 'SKU must look like AU-1001 (2 letters, dash, 4 digits).';
  if (values.category === '') errors.category = 'Choose a category.';
  const price = Number(values.price);
  if (values.price.trim() === '' || Number.isNaN(price) || price <= 0) errors.price = 'Price must be a number greater than 0.';
  const stock = Number(values.stock);
  if (values.stock.trim() === '' || Number.isNaN(stock) || !Number.isInteger(stock) || stock < 0)
    errors.stock = 'Stock must be a whole number of 0 or more.';
  return errors;
}
