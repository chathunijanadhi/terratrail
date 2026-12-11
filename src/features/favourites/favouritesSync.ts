import { createListenerMiddleware, nanoid, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { normalizeCountryCode } from '../countries/countryMapper';
import type { CountrySummary } from '../countries/types';
import { noteSchema } from '../journal/noteValidation';
import {
  changeFinished,
  changeStarted,
  loadFailed,
  loadStarted,
  loadSucceeded,
  selectCanChangeFavourites,
  selectFavouriteEntry,
} from './favouritesSlice';
import { readFavourites, writeFavourites } from './favouritesStorage';
import { hasJournal, type FavouriteChange, type FavouriteEntry } from './types';

type FavouritesThunk<Result = void> = ThunkAction<Promise<Result>, RootState, unknown, UnknownAction>;

export const hydrateFavourites = (): FavouritesThunk => async (dispatch, getState) => {
  const { auth, favourites } = getState();
  if (auth.status !== 'signed-in' || (favourites.status !== 'idle' && favourites.status !== 'load-failed')) {
    return;
  }

  const ownerId = auth.profile.id;
  const generation = nanoid();
  dispatch(loadStarted({ ownerId, generation }));
  try {
    const entries = await readFavourites(ownerId);
    dispatch(loadSucceeded({ generation, entries }));
  } catch {
    dispatch(loadFailed(generation));
  }
};

const persistChange = (change: FavouriteChange): FavouritesThunk<boolean> => async (dispatch, getState) => {
  const state = getState();
  const { favourites } = state;
  if (!selectCanChangeFavourites(state) || favourites.status !== 'ready') {
    return false;
  }

  const { ownerId, generation } = favourites;
  dispatch(changeStarted({ generation, ...change }));
  const updated = getState().favourites;
  if (updated.status !== 'ready' || updated.generation !== generation || !updated.pending) {
    return false;
  }
  try {
    await writeFavourites(ownerId, Object.values(updated.entries));
    dispatch(changeFinished({ generation, saved: true }));
    const current = getState().favourites;
    return current.status === 'ready' && current.generation === generation;
  } catch {
    dispatch(changeFinished({ generation, saved: false }));
    return false;
  }
};

export const toggleFavourite = (country: CountrySummary, confirmedEntry?: FavouriteEntry): FavouritesThunk =>
  async (dispatch, getState) => {
    const { code, name, capital, region, flagUrl } = country;
    if (normalizeCountryCode(code) !== code) {
      return;
    }
    const existing = selectFavouriteEntry(getState(), code);
    if (confirmedEntry && existing !== confirmedEntry) {
      return;
    }
    if (existing) {
      if (!hasJournal(existing) || confirmedEntry === existing) {
        await dispatch(persistChange({ operation: 'remove', code }));
      }
      return;
    }
    const timestamp = new Date().toISOString();
    await dispatch(persistChange({
      operation: 'add', code,
      entry: { country: { code, name, capital, region, flagUrl }, addedAt: timestamp, updatedAt: timestamp },
    }));
  };

export const saveFavouriteNote = (code: string, draft: string): FavouritesThunk<boolean> =>
  async (dispatch, getState) => {
    const state = getState();
    const existing = selectFavouriteEntry(state, code);
    const result = noteSchema.safeParse(draft);
    if (!selectCanChangeFavourites(state) || !existing || !result.success) {
      return false;
    }
    const { note, ...rest } = existing;
    if ((note ?? '') === result.data) {
      return true;
    }
    return dispatch(persistChange({
      operation: 'update', code,
      entry: { ...rest, updatedAt: new Date().toISOString(), ...(result.data ? { note: result.data } : {}) },
    }));
  };

export const favouritesListener = createListenerMiddleware<RootState>();
favouritesListener.startListening({
  predicate: (_action, current, previous) =>
    current.auth.status === 'signed-in' && previous.auth.status !== 'signed-in',
  effect: async (_action, api) => { await api.dispatch(hydrateFavourites()); },
});
