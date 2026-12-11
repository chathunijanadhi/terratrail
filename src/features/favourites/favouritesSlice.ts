import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { sessionCleared } from '../auth/authSlice';
import type { FavouriteEntry } from './types';

type Hydration = { ownerId: number; generation: string };
type FavouritesState =
  | { status: 'idle' }
  | (Hydration & { status: 'loading' | 'load-failed' })
  | (Hydration & {
      status: 'ready';
      entries: Record<string, FavouriteEntry>;
      pending: { code: string; previous: FavouriteEntry | undefined } | null;
      saveFailed: boolean;
    });

const initialState = (): FavouritesState => ({ status: 'idle' });

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    loadStarted: (_state, { payload }: PayloadAction<Hydration>): FavouritesState => ({
      ...payload,
      status: 'loading',
    }),
    loadSucceeded: (state, { payload }: PayloadAction<{ generation: string; entries: FavouriteEntry[] }>): FavouritesState | void => {
      if (state.status !== 'loading' || state.generation !== payload.generation) {
        return;
      }
      const entries: Record<string, FavouriteEntry> = {};
      for (const entry of payload.entries) {
        entries[entry.country.code] ??= entry;
      }
      return {
        status: 'ready', ownerId: state.ownerId, generation: state.generation,
        entries, pending: null, saveFailed: false,
      };
    },
    loadFailed: (state, { payload }: PayloadAction<string>) => {
      if (state.status === 'loading' && state.generation === payload) {
        state.status = 'load-failed';
      }
    },
    changeStarted: (state, { payload }: PayloadAction<{ generation: string; code: string; entry?: FavouriteEntry }>) => {
      if (state.status !== 'ready' || state.generation !== payload.generation || state.pending) {
        return;
      }
      const { code, entry } = payload;
      if (entry ? state.entries[code] : !state.entries[code]) {
        return;
      }
      state.pending = { code, previous: state.entries[code] };
      state.saveFailed = false;
      if (entry) {
        state.entries[code] = entry;
      } else {
        delete state.entries[code];
      }
    },
    changeFinished: (state, { payload }: PayloadAction<{ generation: string; saved: boolean }>) => {
      if (state.status !== 'ready' || state.generation !== payload.generation || !state.pending) {
        return;
      }
      const { code, previous } = state.pending;
      if (!payload.saved) {
        if (previous) {
          state.entries[code] = previous;
        } else {
          delete state.entries[code];
        }
      }
      state.pending = null;
      state.saveFailed = !payload.saved;
    },
  },
  extraReducers: (builder) => builder.addCase(sessionCleared, initialState),
});

export const { loadStarted, loadSucceeded, loadFailed, changeStarted, changeFinished } = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;

export const selectFavouritesStatus = (state: RootState) => state.favourites.status;
export const selectCanChangeFavourites = ({ auth, favourites }: RootState) =>
  auth.status === 'signed-in' && favourites.status === 'ready' &&
  favourites.ownerId === auth.profile.id && !favourites.pending;
export const selectIsFavourite = ({ auth, favourites }: RootState, code: string) =>
  auth.status === 'signed-in' && favourites.status === 'ready' &&
  favourites.ownerId === auth.profile.id && Object.hasOwn(favourites.entries, code);
export const selectFavouriteSaveFailed = (state: RootState) =>
  state.favourites.status === 'ready' && state.favourites.saveFailed;
