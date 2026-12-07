import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export interface Toast {
  id: string;
  kind: 'success' | 'error' | 'info';
  message: string;
}

interface UiState {
  toasts: Toast[];
  paletteOpen: boolean;
}

const initialState: UiState = {
  toasts: [],
  paletteOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    pushToast: {
      reducer: (state, action: PayloadAction<Toast>) => {
        state.toasts.push(action.payload);
        if (state.toasts.length > 4) state.toasts.shift();
      },
      prepare: (kind: Toast['kind'], message: string) => ({ payload: { id: nanoid(), kind, message } }),
    },
    dismissToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    setPaletteOpen: (state, action: PayloadAction<boolean>) => {
      state.paletteOpen = action.payload;
    },
  },
});

export const { pushToast, dismissToast, setPaletteOpen } = uiSlice.actions;
export default uiSlice.reducer;
