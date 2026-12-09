import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import productsReducer, { fetchProducts, removeProducts } from './productsSlice';
import ordersReducer from './ordersSlice';
import uiReducer from './uiSlice';
import { setupProductPersistence } from './index';

/**
 * Regression tests for the empty-catalogue bug: the dashboard showed
 * "No sales yet" and an empty Top sellers list even though the store
 * has sales data, because the persistence subscriber wrote the initial
 * empty product list to localStorage while the catalogue was still
 * loading — and the loader then read that empty list back as the
 * catalogue on every later visit.
 */

const V2_KEY = 'shopadmin.products.v2';
const V1_KEY = 'shopadmin.products.v1';

function createTestStore() {
  const testStore = configureStore({
    reducer: { products: productsReducer, orders: ordersReducer, ui: uiReducer },
  });
  setupProductPersistence(testStore);
  return testStore;
}

beforeEach(() => {
  // In-memory localStorage (vitest runs in node) and a fixed random
  // value so the simulated API never fails (failure is < 0.12) while
  // keeping latency realistic (~600 ms per call).
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
    clear: () => {
      data.clear();
    },
  });
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('product persistence', () => {
  it('does not persist the empty list while products are still loading', async () => {
    const testStore = createTestStore();
    const loading = testStore.dispatch(fetchProducts());
    // The loading race: before the API answers, nothing may be written.
    expect(localStorage.getItem(V2_KEY)).toBeNull();
    await loading;
    expect(testStore.getState().products.items).toHaveLength(14);
    const stored = JSON.parse(localStorage.getItem(V2_KEY) ?? 'null') as unknown[];
    expect(stored).toHaveLength(14);
  });

  it('ignores a poisoned v1 entry and loads the seed catalogue', async () => {
    localStorage.setItem(V1_KEY, '[]');
    const testStore = createTestStore();
    await testStore.dispatch(fetchProducts());
    expect(testStore.getState().products.items).toHaveLength(14);
  });

  it('keeps an intentionally emptied catalogue empty after a reload', async () => {
    const first = createTestStore();
    await first.dispatch(fetchProducts());
    const ids = first.getState().products.items.map((p) => p.id);
    await first.dispatch(removeProducts(ids));
    expect(first.getState().products.items).toHaveLength(0);
    expect(localStorage.getItem(V2_KEY)).toBe('[]');

    const second = createTestStore();
    await second.dispatch(fetchProducts());
    expect(second.getState().products.items).toHaveLength(0);
  });
});
