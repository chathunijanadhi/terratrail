import { configureStore, createSlice } from '@reduxjs/toolkit';

// Temporary navigation preview state. Real session state will be added with authentication.
const previewSlice = createSlice({
  name: 'preview',
  initialState: { active: false },
  reducers: {
    openPreview: (state) => {
      state.active = true;
    },
    closePreview: (state) => {
      state.active = false;
    },
  },
});

export const { openPreview, closePreview } = previewSlice.actions;

export const store = configureStore({
  reducer: { preview: previewSlice.reducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
