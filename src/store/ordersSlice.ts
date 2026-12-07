import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import * as api from '../lib/api';
import type { Order, OrderStatus } from '../types';

export type OrdersStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface OrdersState {
  items: Order[];
  status: OrdersStatus;
  error: string | null;
  updatingId: string | null;
}

const initialState: OrdersState = {
  items: [],
  status: 'idle',
  error: null,
  updatingId: null,
};

export const fetchOrders = createAsyncThunk('orders/fetch', () => api.withRetry(() => api.fetchOrders()));

export const changeOrderStatus = createAsyncThunk(
  'orders/changeStatus',
  async ({ id, status }: { id: string; status: OrderStatus }) => api.updateOrderStatus(id, status),
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action: PayloadAction<Order[]>) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Could not load orders.';
      })
      .addCase(changeOrderStatus.pending, (state, action) => {
        state.updatingId = action.meta.arg.id;
      })
      .addCase(changeOrderStatus.fulfilled, (state, action: PayloadAction<Order>) => {
        state.updatingId = null;
        const index = state.items.findIndex((o) => o.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(changeOrderStatus.rejected, (state) => {
        state.updatingId = null;
      });
  },
});

export default ordersSlice.reducer;
