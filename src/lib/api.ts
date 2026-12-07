import { seedOrders, seedProducts, seedSales } from '../data/seed';
import type { DaySales, Order, Product } from '../types';

/**
 * Simulated async API layer.
 *
 * In a real product these functions would call a REST backend. Here they
 * mimic one: realistic latency (300–900 ms), occasional transient failures
 * (~12% of read requests, like a flaky network), and a retry helper.
 * Every write goes through the same latency so the UI shows honest
 * loading states instead of instant, fake updates.
 */

const LATENCY_MIN = 300;
const LATENCY_MAX = 900;
const FAILURE_RATE = 0.12;

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const latency = () => LATENCY_MIN + Math.random() * (LATENCY_MAX - LATENCY_MIN);

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function maybeFail(): void {
  if (Math.random() < FAILURE_RATE) {
    throw new ApiError('Network request failed — the server did not respond in time.', 503);
  }
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** In-memory "database" seeded on first load. Writes mutate it, like a backend would. */
let db: { products: Product[]; orders: Order[]; sales: DaySales[] } | null = null;

function getDb() {
  if (!db) db = { products: clone(seedProducts), orders: clone(seedOrders), sales: clone(seedSales) };
  return db;
}

export async function fetchProducts(): Promise<Product[]> {
  await delay(latency());
  maybeFail();
  return clone(getDb().products);
}

export async function fetchOrders(): Promise<Order[]> {
  await delay(latency());
  maybeFail();
  return clone(getDb().orders);
}

export async function fetchSales(): Promise<DaySales[]> {
  await delay(latency());
  maybeFail();
  return clone(getDb().sales);
}

export async function createProduct(input: Omit<Product, 'id' | 'sold' | 'createdAt' | 'rating'>): Promise<Product> {
  await delay(latency());
  const product: Product = {
    ...input,
    rating: 0,
    id: `p${Math.random().toString(36).slice(2, 8)}`,
    sold: 0,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  getDb().products.unshift(product);
  return clone(product);
}

export async function updateProduct(id: string, patch: Partial<Product>): Promise<Product> {
  await delay(latency());
  const store = getDb();
  const index = store.products.findIndex((p) => p.id === id);
  if (index === -1) throw new ApiError(`Product ${id} not found.`, 404);
  store.products[index] = { ...store.products[index], ...patch };
  return clone(store.products[index]);
}

export async function deleteProducts(ids: string[]): Promise<string[]> {
  await delay(latency());
  const store = getDb();
  store.products = store.products.filter((p) => !ids.includes(p.id));
  return ids;
}

export async function updateOrderStatus(id: string, status: Order['status']): Promise<Order> {
  await delay(latency());
  const store = getDb();
  const order = store.orders.find((o) => o.id === id);
  if (!order) throw new ApiError(`Order ${id} not found.`, 404);
  order.status = status;
  return clone(order);
}

/**
 * Retry a request with exponential back-off.
 * `attempts` is the total number of tries (first try + retries).
 */
export async function withRetry<T>(fn: () => Promise<T>, attempts = 3, baseDelayMs = 400): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < attempts - 1) {
        await delay(baseDelayMs * 2 ** attempt);
      }
    }
  }
  throw lastError;
}
