import { combineReducers, configureStore, createSlice } from '@reduxjs/toolkit';

import { authReducer } from '../features/auth/authSlice';
import { countriesApi } from '../features/countries/countriesApi';
import { favouritesReducer } from '../features/favourites/favouritesSlice';
import { favouritesListener } from '../features/favourites/favouritesSync';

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

const rootReducer = combineReducers({
  auth: authReducer,
  preview: previewSlice.reducer,
  favourites: favouritesReducer,
  [countriesApi.reducerPath]: countriesApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware()
    .prepend(favouritesListener.middleware)
    .concat(countriesApi.middleware),
});

export type AppDispatch = typeof store.dispatch;
