import { configureStore, createSlice } from '@reduxjs/toolkit';

import { authReducer } from '../features/auth/authSlice';
import { countriesApi } from '../features/countries/countriesApi';

// Temporary development navigation preview, independent of the session.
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
  reducer: {
    auth: authReducer,
    preview: previewSlice.reducer,
    [countriesApi.reducerPath]: countriesApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(countriesApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
