import { createListenerMiddleware, nanoid, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import type { CountrySummary } from '../countries/types';
import {
  changeFinished,
  changeStarted,
  loadFailed,
  loadStarted,
  loadSucceeded,
  selectCanChangeFavourites,
} from './favouritesSlice';
import { readFavourites, writeFavourites } from './favouritesStorage';

type FavouritesThunk = ThunkAction<Promise<void>, RootState, unknown, UnknownAction>;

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

export const toggleFavourite = (country: CountrySummary): FavouritesThunk => async (dispatch, getState) => {
  const state = getState();
  const { favourites } = state;
  if (!selectCanChangeFavourites(state) || favourites.status !== 'ready') {
    return;
  }

  const { ownerId, generation, entries } = favourites;
  const { code, name, capital, region, flagUrl } = country;
  const timestamp = new Date().toISOString();
  const entry = entries[code] ? undefined : {
    country: { code, name, capital, region, flagUrl },
    addedAt: timestamp,
    updatedAt: timestamp,
  };
  dispatch(changeStarted({ generation, code, entry }));
  const updated = getState().favourites;
  if (updated.status !== 'ready' || updated.generation !== generation) {
    return;
  }
  try {
    await writeFavourites(ownerId, Object.values(updated.entries));
    dispatch(changeFinished({ generation, saved: true }));
  } catch {
    dispatch(changeFinished({ generation, saved: false }));
  }
};

export const favouritesListener = createListenerMiddleware<RootState>();
favouritesListener.startListening({
  predicate: (_action, current, previous) =>
    current.auth.status === 'signed-in' && previous.auth.status !== 'signed-in',
  effect: async (_action, api) => { await api.dispatch(hydrateFavourites()); },
});
