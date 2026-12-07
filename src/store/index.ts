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

/** Persist product edits to localStorage so the catalogue survives a reload. */
let lastSerialized = '';
store.subscribe(() => {
  const items = store.getState().products.items;
  const serialized = JSON.stringify(items);
  if (serialized !== lastSerialized) {
    lastSerialized = serialized;
    persistProducts(items);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
