import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import * as api from '../lib/api';
import type { Product } from '../types';

export type ProductsStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface ProductsState {
  items: Product[];
  status: ProductsStatus;
  error: string | null;
  saving: boolean;
}

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
  saving: false,
};

// v2: the v1 key could hold an empty list written while the catalogue was
// still loading (see store/index.ts), which the loader then read back as
// "the user has no products". v2 starts from a clean key.
const STORAGE_KEY = 'shopadmin.products.v2';

function loadPersisted(): Product[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Product[]) : null;
  } catch {
    return null;
  }
}

export const fetchProducts = createAsyncThunk('products/fetch', async () => {
  const persisted = loadPersisted();
  if (persisted) return persisted;
  return api.withRetry(() => api.fetchProducts());
});

export const addProduct = createAsyncThunk(
  'products/add',
  async (input: Omit<Product, 'id' | 'sold' | 'createdAt' | 'rating'>) => api.createProduct(input),
);

export const editProduct = createAsyncThunk(
  'products/edit',
  async ({ id, patch }: { id: string; patch: Partial<Product> }) => api.updateProduct(id, patch),
);

export const removeProducts = createAsyncThunk('products/remove', async (ids: string[]) => api.deleteProducts(ids));

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action: PayloadAction<Product[]>) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Could not load products.';
      })
      .addCase(addProduct.pending, (state) => {
        state.saving = true;
      })
      .addCase(addProduct.fulfilled, (state, action: PayloadAction<Product>) => {
        state.saving = false;
        state.items.unshift(action.payload);
      })
      .addCase(addProduct.rejected, (state) => {
        state.saving = false;
      })
      .addCase(editProduct.pending, (state) => {
        state.saving = true;
      })
      .addCase(editProduct.fulfilled, (state, action: PayloadAction<Product>) => {
        state.saving = false;
        const index = state.items.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(editProduct.rejected, (state) => {
        state.saving = false;
      })
      .addCase(removeProducts.fulfilled, (state, action: PayloadAction<string[]>) => {
        state.items = state.items.filter((p) => !action.payload.includes(p.id));
      });
  },
});

export default productsSlice.reducer;

export function persistProducts(items: Product[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage full or unavailable — the in-memory state still works.
  }
}
