import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { sessionCleared } from '../auth/authSlice';
import type { FavouriteChange, FavouriteEntry } from './types';

type Hydration = { ownerId: number; generation: string };
type FavouritesState =
  | { status: 'idle' }
  | (Hydration & { status: 'loading' | 'load-failed' })
  | (Hydration & {
      status: 'ready';
      entries: Record<string, FavouriteEntry>;
      pending: { code: string; previous: FavouriteEntry | undefined; operation: FavouriteChange['operation'] } | null;
      saveFailed: boolean;
      feedback?: string;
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
    changeStarted: (state, { payload }: PayloadAction<FavouriteChange & { generation: string }>) => {
      if (state.status !== 'ready' || state.generation !== payload.generation || state.pending) {
        return;
      }
      const { code, operation } = payload;
      const exists = Object.hasOwn(state.entries, code);
      if (operation === 'add' ? exists : !exists) {
        return;
      }
      state.pending = { code, previous: state.entries[code], operation };
      state.saveFailed = false;
      delete state.feedback;
      // Keep the journal mounted until a removal has actually been saved.
      if (operation !== 'remove') {
        state.entries[code] = payload.entry;
      }
    },
    changeFinished: (state, { payload }: PayloadAction<{ generation: string; saved: boolean }>) => {
      if (state.status !== 'ready' || state.generation !== payload.generation || !state.pending) {
        return;
      }
      const { code, previous, operation } = state.pending;
      if (payload.saved && operation === 'remove') {
        delete state.entries[code];
      } else if (!payload.saved && operation !== 'remove') {
        if (previous) {
          state.entries[code] = previous;
        } else {
          delete state.entries[code];
        }
      }
      if (payload.saved && operation === 'add') state.feedback = `${state.entries[code]?.country.name ?? code} saved to favourites`;
      if (payload.saved && operation === 'remove') state.feedback = `${previous?.country.name ?? code} removed from favourites`;
      state.pending = null;
      state.saveFailed = !payload.saved && operation !== 'update';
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
const emptyEntries: Record<string, FavouriteEntry> = {};
const selectOwnedEntries = ({ auth, favourites }: RootState) =>
  auth.status === 'signed-in' && favourites.status === 'ready' && favourites.ownerId === auth.profile.id
    ? favourites.entries
    : emptyEntries;
export const selectFavouriteEntry = (state: RootState, code: string) => {
  const entries = selectOwnedEntries(state);
  return Object.hasOwn(entries, code) ? entries[code] : undefined;
};
export const selectIsFavourite = (state: RootState, code: string) => Boolean(selectFavouriteEntry(state, code));
export const selectFavouriteEntries = createSelector([selectOwnedEntries], (entries) =>
  Object.values(entries).sort((a, b) => b.addedAt.localeCompare(a.addedAt) || a.country.code.localeCompare(b.country.code)),
);
export const selectFavouriteSaveFailed = (state: RootState) =>
  state.favourites.status === 'ready' && state.favourites.saveFailed;
