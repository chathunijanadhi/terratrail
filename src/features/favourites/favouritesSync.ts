import { createListenerMiddleware, nanoid, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { normalizeCountryCode } from '../countries/countryMapper';
import type { CountrySummary } from '../countries/types';
import { noteSchema } from '../journal/noteValidation';
import {
  discardSavedJournalPhoto, prepareSavedJournalPhoto, reconcileSavedJournalPhotos, serializeJournalPhotos,
  type JournalPhotoDraft,
} from '../journal/photoStorage';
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

export type PhotoJournalScope = { countryCode: string; ownerId: number; generation: string };

function scopedEntry(state: RootState, scope: PhotoJournalScope) {
  const { favourites } = state;
  return favourites.status === 'ready' && favourites.ownerId === scope.ownerId && favourites.generation === scope.generation
    ? selectFavouriteEntry(state, scope.countryCode)
    : undefined;
}

export const hydrateFavourites = (): FavouritesThunk => async (dispatch, getState) => {
  const { auth, favourites } = getState();
  if (auth.status !== 'signed-in' || (favourites.status !== 'idle' && favourites.status !== 'load-failed')) {
    return;
  }

  const ownerId = auth.profile.id;
  const generation = nanoid();
  dispatch(loadStarted({ ownerId, generation }));
  try {
    const entries = await serializeJournalPhotos(ownerId, async () => {
      const saved = await readFavourites(ownerId);
      const referenced = new Set(saved.flatMap((entry) => entry.photoFilename ? [entry.photoFilename] : []));
      reconcileSavedJournalPhotos(ownerId, referenced);
      return saved;
    });
    dispatch(loadSucceeded({ generation, entries }));
  } catch {
    dispatch(loadFailed(generation));
  }
};

const persistChange = (change: FavouriteChange, obsoletePhoto?: string): FavouritesThunk<boolean> => async (dispatch, getState) => {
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
  const entries = Object.values(updated.entries)
    .filter((entry) => change.operation !== 'remove' || entry.country.code !== change.code);
  try {
    await writeFavourites(ownerId, entries);
  } catch {
    dispatch(changeFinished({ generation, saved: false }));
    return false;
  }
  if (obsoletePhoto && !entries.some((entry) => entry.photoFilename === obsoletePhoto)) {
    await discardSavedJournalPhoto(ownerId, obsoletePhoto);
  }
  dispatch(changeFinished({ generation, saved: true }));
  return true;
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
        const { favourites } = getState();
        const { photoFilename } = existing;
        if (photoFilename && favourites.status === 'ready') {
          const { ownerId, generation } = favourites;
          const scope = { ownerId, generation, countryCode: code };
          await serializeJournalPhotos(ownerId, async () => {
            if (scopedEntry(getState(), scope) === existing) {
              await dispatch(persistChange({ operation: 'remove', code }, photoFilename));
            }
          });
        } else {
          await dispatch(persistChange({ operation: 'remove', code }));
        }
      }
      return;
    }
    const timestamp = new Date().toISOString();
    await dispatch(persistChange({
      operation: 'add', code,
      entry: { country: { code, name, capital, region, flagUrl }, addedAt: timestamp, updatedAt: timestamp },
    }));
  };

export const saveFavouritePhoto = (scope: PhotoJournalScope, draft: JournalPhotoDraft): FavouritesThunk<boolean> =>
  async (dispatch, getState) => {
    if (draft.ownerId !== scope.ownerId) {
      return false;
    }
    return serializeJournalPhotos(scope.ownerId, async () => {
      const original = scopedEntry(getState(), scope);
      if (!original || !selectCanChangeFavourites(getState())) {
        return false;
      }
      let filename: string | undefined;
      let committed = false;
      try {
        filename = await prepareSavedJournalPhoto(draft);
        if (scopedEntry(getState(), scope) !== original) {
          return false;
        }
        committed = await dispatch(persistChange({
          operation: 'update',
          code: scope.countryCode,
          entry: { ...original, photoFilename: filename, updatedAt: new Date().toISOString() },
        }, original.photoFilename));
        return committed;
      } catch {
        return false;
      } finally {
        if (filename && !committed) {
          await discardSavedJournalPhoto(scope.ownerId, filename);
        }
      }
    });
  };

export const removeFavouritePhoto = (scope: PhotoJournalScope, expectedFilename: string): FavouritesThunk<boolean> =>
  async (dispatch, getState) => serializeJournalPhotos(scope.ownerId, async () => {
    const original = scopedEntry(getState(), scope);
    if (!original || original.photoFilename !== expectedFilename) {
      return false;
    }
    const { photoFilename, ...entry } = original;
    return dispatch(persistChange({
      operation: 'update', code: scope.countryCode,
      entry: { ...entry, updatedAt: new Date().toISOString() },
    }, photoFilename));
  });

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
