import { configureStore } from '@reduxjs/toolkit';
import ordersReducer from './ordersSlice';
import productsReducer, { persistProducts } from './productsSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    products: productsReducer,
    orders: ordersReducer,
    ui: uiReducer,
  },
});

/**
 * Persist product edits to localStorage so the catalogue survives a reload.
 *
 * Only persist once the catalogue has actually loaded (status
 * 'succeeded'). Persisting earlier writes the initial empty list to
 * storage, and the next load reads that empty list back as if the user
 * had no products at all — the dashboard then shows "No sales yet" and
 * an empty Top sellers list even though the store has sales data.
 */
export function setupProductPersistence(storeInstance: typeof store): void {
  let lastSerialized = '';
  storeInstance.subscribe(() => {
    const { items, status } = storeInstance.getState().products;
    if (status !== 'succeeded') return;
    const serialized = JSON.stringify(items);
    if (serialized !== lastSerialized) {
      lastSerialized = serialized;
      persistProducts(items);
    }
  });
}

setupProductPersistence(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
