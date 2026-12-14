import { describe, expect, it } from 'vitest';
import type { Order, Product, ProductFilters } from '../types';
import {
  computeDashboardStats,
  filterOrders,
  filterProducts,
  orderTotal,
  paginate,
  productsToCsv,
  revenueByCategory,
  togglePageSelection,
  validateProductForm,
} from './utils';
import { seedOrders, seedProducts, seedSales } from '../data/seed';
import { withRetry } from './api';

const baseFilters: ProductFilters = { query: '', category: 'All', sortKey: 'name', sortDir: 'asc' };

describe('filterProducts', () => {
  it('matches by name, case-insensitively', () => {
    const result = filterProducts(seedProducts, { ...baseFilters, query: 'headphones' });
    expect(result.map((p) => p.id)).toEqual(['p01']);
  });

  it('matches by SKU', () => {
    const result = filterProducts(seedProducts, { ...baseFilters, query: 'ga-400' });
    expect(result).toHaveLength(3);
  });

  it('filters by category', () => {
    const result = filterProducts(seedProducts, { ...baseFilters, category: 'Gaming' });
    expect(result.every((p) => p.category === 'Gaming')).toBe(true);
    expect(result).toHaveLength(3);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterProducts(seedProducts, { ...baseFilters, query: 'zzz-no-such-product' })).toHaveLength(0);
  });

  it('sorts by price descending', () => {
    const result = filterProducts(seedProducts, { ...baseFilters, sortKey: 'price', sortDir: 'desc' });
    expect(result[0].price).toBeGreaterThanOrEqual(result[1].price);
    expect(result[0].id).toBe('p11'); // Storm 27" Gaming Monitor, €329.99
  });
});

describe('paginate', () => {
  it('slices the requested page', () => {
    const { pageItems, totalPages } = paginate(seedProducts, 2, 8);
    expect(totalPages).toBe(2);
    expect(pageItems).toHaveLength(6);
  });

  it('clamps out-of-range pages', () => {
    const { pageItems, totalPages } = paginate(seedProducts, 99, 8);
    expect(totalPages).toBe(2);
    expect(pageItems).toHaveLength(6);
  });
});

describe('togglePageSelection', () => {
  it('adds the current page without dropping selections from other pages', () => {
    const result = togglePageSelection(new Set(['p01', 'p02']), ['p09', 'p10'], true);
    expect([...result].sort()).toEqual(['p01', 'p02', 'p09', 'p10']);
  });

  it('removes only the current page when unchecked', () => {
    const result = togglePageSelection(new Set(['p01', 'p09', 'p10']), ['p09', 'p10'], false);
    expect([...result]).toEqual(['p01']);
  });

  it('does not mutate the previous selection', () => {
    const previous = new Set(['p01']);
    togglePageSelection(previous, ['p09'], true);
    expect([...previous]).toEqual(['p01']);
  });
});

describe('computeDashboardStats', () => {
  it('sums revenue and orders over the requested range', () => {
    const stats = computeDashboardStats(seedSales, seedProducts, 30);
    const expectedRevenue = seedSales.slice(-30).reduce((s, d) => s + d.revenue, 0);
    expect(stats.revenue).toBeCloseTo(expectedRevenue, 2);
    expect(stats.orders).toBe(seedSales.slice(-30).reduce((s, d) => s + d.orders, 0));
    expect(stats.avgOrderValue).toBeCloseTo(expectedRevenue / stats.orders, 2);
  });

  it('counts low-stock products (stock < 10)', () => {
    const stats = computeDashboardStats(seedSales, seedProducts, 7);
    // p03 (7), p07 (4), p11 (9), p13 (0)
    expect(stats.lowStockCount).toBe(4);
  });

  it('ranks top products by units sold', () => {
    const stats = computeDashboardStats(seedSales, seedProducts, 30);
    expect(stats.topProducts[0].id).toBe('p06'); // Drift USB-C Hub, 812 sold
    expect(stats.topProducts).toHaveLength(5);
  });

  it('reports no delta when the range covers the whole series (no previous period)', () => {
    // seedSales is exactly 90 days, so the 90-day view has nothing before it
    // to compare against — it must not invent a +100% jump.
    const stats = computeDashboardStats(seedSales, seedProducts, 90);
    expect(stats.revenueDeltaPct).toBeNull();
    expect(stats.ordersDeltaPct).toBeNull();
    expect(stats.revenue).toBeCloseTo(seedSales.reduce((s, d) => s + d.revenue, 0), 2);
  });

  it('still reports a delta when a full previous period exists', () => {
    const stats = computeDashboardStats(seedSales, seedProducts, 30);
    expect(typeof stats.revenueDeltaPct).toBe('number');
    expect(typeof stats.ordersDeltaPct).toBe('number');
  });

  it('returns no top products when the product list has not loaded yet', () => {
    // The dashboard must not render this as an empty "Top sellers" list —
    // an empty product list here means "still loading", not "nothing sold".
    const stats = computeDashboardStats(seedSales, [], 30);
    expect(stats.topProducts).toHaveLength(0);
  });
});

describe('revenueByCategory', () => {
  it('aggregates price × units sold per category, best first', () => {
    const result = revenueByCategory(seedProducts);
    expect(result[0].value).toBeGreaterThanOrEqual(result[1].value);
    expect(result.reduce((s, r) => s + r.value, 0)).toBeGreaterThan(0);
    expect(new Set(result.map((r) => r.name)).size).toBe(result.length);
  });

  it('returns an empty list when there are no products', () => {
    expect(revenueByCategory([])).toEqual([]);
  });

  it('omits categories with no revenue instead of rendering zero-value slices', () => {
    const unsold: Product[] = [
      { ...seedProducts[0], id: 'x1', sold: 0 },
      { ...seedProducts[1], id: 'x2', sold: 0 },
    ];
    expect(revenueByCategory(unsold)).toEqual([]);
    const mixed = [...unsold, seedProducts[3]]; // Gaming mouse, 540 sold
    expect(revenueByCategory(mixed).map((r) => r.name)).toEqual(['Gaming']);
  });
});

describe('orderTotal', () => {
  it('sums qty × price across line items', () => {
    const order: Order = seedOrders[0];
    expect(orderTotal(order)).toBeCloseTo(248.99, 2);
  });
});

describe('filterOrders', () => {
  it('filters by status', () => {
    expect(filterOrders(seedOrders, 'delivered', '')).toHaveLength(3);
    expect(filterOrders(seedOrders, 'cancelled', '')).toHaveLength(1);
  });

  it('searches customer and order id', () => {
    expect(filterOrders(seedOrders, 'all', 'ORD-9044')[0].customer).toBe('Cian Murphy');
    expect(filterOrders(seedOrders, 'all', 'saoirse')).toHaveLength(1);
  });
});

describe('productsToCsv', () => {
  it('emits a header plus one row per product', () => {
    const csv = productsToCsv(seedProducts.slice(0, 2));
    const lines = csv.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe('SKU,Name,Category,Price (EUR),Stock,Rating,Units Sold');
    expect(lines[1]).toContain('AU-1001,Aurora Wireless Headphones,Audio,129.99,42,4.8,312');
  });

  it('quotes fields containing commas', () => {
    const product: Product = { ...seedProducts[10], name: 'Storm 27", Gaming Monitor' };
    expect(productsToCsv([product])).toContain('"Storm 27"", Gaming Monitor"');
  });

  it('quotes fields containing line breaks so one product stays one row', () => {
    const product: Product = { ...seedProducts[0], name: 'Aurora\nWireless Headphones' };
    const csv = productsToCsv([product]);
    expect(csv).toContain('"Aurora\nWireless Headphones"');
    // Header + the quoted row: the embedded newline must not look like a
    // separate record, so the row still ends with the numeric columns.
    expect(csv.endsWith(',129.99,42,4.8,312')).toBe(true);
  });

  it('neutralises names a spreadsheet would run as a formula', () => {
    for (const name of ['=2+2', '+2+2', '-2+2', '@SUM(A1:A2)', '  =2+2']) {
      const product: Product = { ...seedProducts[0], name };
      expect(productsToCsv([product])).toContain(`,'${name},`);
    }
  });
});

describe('validateProductForm', () => {
  it('accepts a valid form', () => {
    expect(validateProductForm({ name: 'Test Product', sku: 'AU-1001', category: 'Audio', price: '49.99', stock: '10' })).toEqual({});
  });

  it('flags a short name, bad SKU, missing category, bad price and bad stock', () => {
    const errors = validateProductForm({ name: 'AB', sku: 'bad', category: '', price: '-5', stock: '1.5' });
    expect(errors.name).toBeDefined();
    expect(errors.sku).toBeDefined();
    expect(errors.category).toBeDefined();
    expect(errors.price).toBeDefined();
    expect(errors.stock).toBeDefined();
  });
});

describe('withRetry', () => {
  it('retries a failing request and eventually succeeds', async () => {
    let attempts = 0;
    const result = await withRetry(async () => {
      attempts += 1;
      if (attempts < 3) throw new Error('flaky');
      return 'ok';
    }, 3, 1);
    expect(result).toBe('ok');
    expect(attempts).toBe(3);
  });

  it('throws after the attempts are exhausted', async () => {
    await expect(withRetry(async () => {
      throw new Error('always fails');
    }, 2, 1)).rejects.toThrow('always fails');
  });
});
