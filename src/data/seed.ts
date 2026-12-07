import type { Category, DaySales, Order, Product } from '../types';

export const CATEGORIES: Category[] = ['Audio', 'Wearables', 'Home', 'Gaming', 'Accessories'];

export const CATEGORY_COLOURS: Record<Category, string> = {
  Audio: '#6366f1',
  Wearables: '#0ea5e9',
  Home: '#f59e0b',
  Gaming: '#8b5cf6',
  Accessories: '#10b981',
};

export const seedProducts: Product[] = [
  { id: 'p01', name: 'Aurora Wireless Headphones', sku: 'AU-1001', category: 'Audio', price: 129.99, stock: 42, rating: 4.8, sold: 312, createdAt: '2026-08-14' },
  { id: 'p02', name: 'Pulse Smartwatch Series 5', sku: 'WE-2001', category: 'Wearables', price: 199.0, stock: 18, rating: 4.6, sold: 428, createdAt: '2026-07-02' },
  { id: 'p03', name: 'Halo Smart Speaker', sku: 'HO-3001', category: 'Home', price: 89.99, stock: 7, rating: 4.5, sold: 265, createdAt: '2026-09-21' },
  { id: 'p04', name: 'Vortex Pro Gaming Mouse', sku: 'GA-4001', category: 'Gaming', price: 74.5, stock: 63, rating: 4.9, sold: 540, createdAt: '2026-06-11' },
  { id: 'p05', name: 'Nimbus Mechanical Keyboard', sku: 'GA-4002', category: 'Gaming', price: 149.99, stock: 25, rating: 4.7, sold: 198, createdAt: '2026-08-30' },
  { id: 'p06', name: 'Drift USB-C Hub 7-in-1', sku: 'AC-5001', category: 'Accessories', price: 49.99, stock: 120, rating: 4.4, sold: 812, createdAt: '2026-05-19' },
  { id: 'p07', name: 'Echo Noise-Cancelling Earbuds', sku: 'AU-1002', category: 'Audio', price: 99.0, stock: 4, rating: 4.6, sold: 376, createdAt: '2026-10-05' },
  { id: 'p08', name: 'Trail Fitness Band', sku: 'WE-2002', category: 'Wearables', price: 59.99, stock: 88, rating: 4.3, sold: 294, createdAt: '2026-09-02' },
  { id: 'p09', name: 'Lumen Smart Bulb (4-pack)', sku: 'HO-3002', category: 'Home', price: 39.99, stock: 210, rating: 4.5, sold: 655, createdAt: '2026-04-27' },
  { id: 'p10', name: 'Apex 4K Webcam', sku: 'AC-5002', category: 'Accessories', price: 119.99, stock: 31, rating: 4.7, sold: 143, createdAt: '2026-10-18' },
  { id: 'p11', name: 'Storm 27" Gaming Monitor', sku: 'GA-4003', category: 'Gaming', price: 329.99, stock: 9, rating: 4.8, sold: 87, createdAt: '2026-11-03' },
  { id: 'p12', name: 'Breeze Portable Speaker', sku: 'AU-1003', category: 'Audio', price: 69.99, stock: 54, rating: 4.4, sold: 221, createdAt: '2026-07-25' },
  { id: 'p13', name: 'Orbit Wireless Charger', sku: 'AC-5003', category: 'Accessories', price: 29.99, stock: 0, rating: 4.2, sold: 489, createdAt: '2026-06-08' },
  { id: 'p14', name: 'Haven Robot Vacuum', sku: 'HO-3003', category: 'Home', price: 249.99, stock: 14, rating: 4.6, sold: 132, createdAt: '2026-11-12' },
];

export const seedOrders: Order[] = [
  { id: 'ORD-9041', customer: 'Amelia O’Connor', email: 'amelia.oconnor@example.ie', items: [{ productId: 'p02', name: 'Pulse Smartwatch Series 5', qty: 1, price: 199 }, { productId: 'p06', name: 'Drift USB-C Hub 7-in-1', qty: 1, price: 49.99 }], total: 248.99, status: 'delivered', date: '2026-12-06', channel: 'Online' },
  { id: 'ORD-9042', customer: 'Liam Byrne', email: 'liam.byrne@example.ie', items: [{ productId: 'p04', name: 'Vortex Pro Gaming Mouse', qty: 2, price: 74.5 }], total: 149.0, status: 'shipped', date: '2026-12-06', channel: 'Online' },
  { id: 'ORD-9043', customer: 'Saoirse Kelly', email: 'saoirse.kelly@example.ie', items: [{ productId: 'p01', name: 'Aurora Wireless Headphones', qty: 1, price: 129.99 }], total: 129.99, status: 'processing', date: '2026-12-05', channel: 'Retail' },
  { id: 'ORD-9044', customer: 'Cian Murphy', email: 'cian.murphy@example.ie', items: [{ productId: 'p11', name: 'Storm 27" Gaming Monitor', qty: 1, price: 329.99 }, { productId: 'p05', name: 'Nimbus Mechanical Keyboard', qty: 1, price: 149.99 }], total: 479.98, status: 'pending', date: '2026-12-05', channel: 'Online' },
  { id: 'ORD-9045', customer: 'Niamh Walsh', email: 'niamh.walsh@example.ie', items: [{ productId: 'p07', name: 'Echo Noise-Cancelling Earbuds', qty: 1, price: 99 }], total: 99.0, status: 'delivered', date: '2026-12-04', channel: 'Marketplace' },
  { id: 'ORD-9046', customer: 'Eoin Fitzgerald', email: 'eoin.fitz@example.ie', items: [{ productId: 'p14', name: 'Haven Robot Vacuum', qty: 1, price: 249.99 }], total: 249.99, status: 'shipped', date: '2026-12-04', channel: 'Online' },
  { id: 'ORD-9047', customer: 'Aoife Ryan', email: 'aoife.ryan@example.ie', items: [{ productId: 'p09', name: 'Lumen Smart Bulb (4-pack)', qty: 3, price: 39.99 }], total: 119.97, status: 'cancelled', date: '2026-12-03', channel: 'Online' },
  { id: 'ORD-9048', customer: 'Darragh Nolan', email: 'darragh.nolan@example.ie', items: [{ productId: 'p03', name: 'Halo Smart Speaker', qty: 1, price: 89.99 }, { productId: 'p12', name: 'Breeze Portable Speaker', qty: 1, price: 69.99 }], total: 159.98, status: 'processing', date: '2026-12-03', channel: 'Retail' },
  { id: 'ORD-9049', customer: 'Grace Brennan', email: 'grace.brennan@example.ie', items: [{ productId: 'p10', name: 'Apex 4K Webcam', qty: 1, price: 119.99 }], total: 119.99, status: 'delivered', date: '2026-12-02', channel: 'Marketplace' },
  { id: 'ORD-9050', customer: 'Finn Gallagher', email: 'finn.g@example.ie', items: [{ productId: 'p08', name: 'Trail Fitness Band', qty: 2, price: 59.99 }], total: 119.98, status: 'pending', date: '2026-12-02', channel: 'Online' },
];

/** Deterministic pseudo-random generator so charts are stable between renders. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 90 days of daily sales ending 2026-12-06, with a weekly seasonality pattern. */
export function buildSalesSeries(): DaySales[] {
  const rand = mulberry32(42);
  const days: DaySales[] = [];
  const start = new Date('2026-09-08T00:00:00Z');
  for (let i = 0; i < 90; i++) {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    const weekday = d.getUTCDay();
    const weekendBoost = weekday === 0 || weekday === 6 ? 1.35 : 1;
    const trend = 1 + i * 0.004;
    const orders = Math.round((18 + rand() * 22) * weekendBoost * trend);
    const revenue = Math.round((orders * (62 + rand() * 28)) * 100) / 100;
    days.push({ date: d.toISOString().slice(0, 10), revenue, orders });
  }
  return days;
}

export const seedSales = buildSalesSeries();
