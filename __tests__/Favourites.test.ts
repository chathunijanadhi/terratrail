import AsyncStorage from '@react-native-async-storage/async-storage';

import { store } from '../src/app/store';
import { sessionCleared, sessionRestored } from '../src/features/auth/authSlice';
import {
  changeFinished,
  changeStarted,
  favouritesReducer,
  loadStarted,
  loadSucceeded,
  selectCanChangeFavourites,
  selectFavouriteEntry,
  selectIsFavourite,
} from '../src/features/favourites/favouritesSlice';
import { readFavourites, writeFavourites } from '../src/features/favourites/favouritesStorage';
import { hydrateFavourites, saveFavouriteNote, toggleFavourite } from '../src/features/favourites/favouritesSync';
import { NOTE_MAX_LENGTH, noteSchema } from '../src/features/journal/noteValidation';

const sriLanka = {
  code: 'LK', name: 'Sri Lanka', capital: null, region: 'Asia', flagUrl: 'https://flagcdn.com/w320/lk.png',
};
const japan = { ...sriLanka, code: 'JP', name: 'Japan' };
const entry = {
  country: sriLanka, addedAt: '2026-12-11T00:00:00.000Z', updatedAt: '2026-12-11T00:00:00.000Z',
};
const profile = { id: 1, username: 'demo', firstName: 'Demo', lastName: 'Traveller', email: 'demo@example.com' };

beforeEach(async () => {
  store.dispatch(sessionCleared());
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

function waitForHydration() {
  if (store.getState().favourites.status !== 'loading') {
    return Promise.resolve();
  }
  return new Promise<void>((resolve) => {
    const unsubscribe = store.subscribe(() => {
      if (store.getState().favourites.status !== 'loading') {
        unsubscribe();
        resolve();
      }
    });
  });
}

test('deduplicates hydrated entries, rejects duplicate adds, and removes by country code', () => {
  const generation = 'test-generation';
  const loading = favouritesReducer(undefined, loadStarted({ ownerId: 1, generation }));
  const ready = favouritesReducer(loading, loadSucceeded({ generation, entries: [entry, entry] }));
  expect(ready).toMatchObject({ entries: { LK: entry }, pending: null });
  expect(favouritesReducer(ready, changeStarted({ generation, operation: 'add', code: 'LK', entry }))).toBe(ready);
  const removed = favouritesReducer(ready, changeStarted({ generation, operation: 'remove', code: 'LK' }));
  expect(favouritesReducer(removed, changeFinished({ generation, saved: true })))
    .toMatchObject({ entries: {}, pending: null });
});

test('stores only validated favourites under the owner’s versioned key', async () => {
  const entryWithExtras = { ...entry, accessToken: 'fake-token', country: { ...entry.country, password: 'extra' } };
  await writeFavourites(1, [entryWithExtras]);

  expect(AsyncStorage.setItem).toHaveBeenCalledWith(
    'terratrail:favourites:v1:1',
    JSON.stringify({ version: 1, entries: [entry] }),
  );
  await expect(readFavourites(1)).resolves.toEqual([entry]);
  await expect(readFavourites(2)).resolves.toEqual([]);
  await expect(readFavourites(0)).rejects.toThrow('Invalid favourites owner.');
});

test('queues writes and reads for one owner without blocking another account', async () => {
  const { promise, resolve } = Promise.withResolvers<void>();
  const newer = { ...entry, country: japan };
  jest.mocked(AsyncStorage.setItem).mockReturnValueOnce(promise);
  const firstWrite = writeFavourites(1, [entry]);
  const secondWrite = writeFavourites(1, [newer]);
  const reading = readFavourites(1);

  await expect(readFavourites(2)).resolves.toEqual([]);
  expect(AsyncStorage.getItem).not.toHaveBeenCalledWith('terratrail:favourites:v1:1');
  expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);

  resolve();
  await Promise.all([firstWrite, secondWrite]);
  await expect(reading).resolves.toEqual([newer]);
});

test('moves a malformed saved list to a retriable error without overwriting it', async () => {
  const read = jest.mocked(AsyncStorage.getItem).mockResolvedValueOnce('not JSON');
  store.dispatch(sessionRestored(profile));
  await waitForHydration();
  expect(store.getState().favourites.status).toBe('load-failed');
  await store.dispatch(toggleFavourite(sriLanka));
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();

  read.mockResolvedValueOnce(JSON.stringify({ version: 1, entries: [entry] }));
  await store.dispatch(hydrateFavourites());
  expect(selectIsFavourite(store.getState(), 'LK')).toBe(true);
});

test('blocks changes until hydration and recovers saved entries after sign-out and a new sign-in', async () => {
  const { promise, resolve } = Promise.withResolvers<string | null>();
  jest.mocked(AsyncStorage.getItem).mockReturnValueOnce(promise);
  store.dispatch(sessionRestored(profile));
  expect(selectCanChangeFavourites(store.getState())).toBe(false);
  await store.dispatch(toggleFavourite(sriLanka));
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  resolve(null);
  await waitForHydration();

  await store.dispatch(toggleFavourite(sriLanka));
  store.dispatch(sessionCleared());
  expect(selectIsFavourite(store.getState(), 'LK')).toBe(false);
  store.dispatch(sessionRestored({ ...profile, id: 2 }));
  await waitForHydration();
  expect(selectIsFavourite(store.getState(), 'LK')).toBe(false);

  store.dispatch(sessionCleared());
  store.dispatch(sessionRestored(profile));
  await waitForHydration();
  expect(selectIsFavourite(store.getState(), 'LK')).toBe(true);
});

test('rolls back failed saves without applying their result to a different account', async () => {
  store.dispatch(sessionRestored(profile));
  await waitForHydration();
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Write failed'));
  await store.dispatch(toggleFavourite(sriLanka));
  expect(selectIsFavourite(store.getState(), 'LK')).toBe(false);
  expect(store.getState().favourites).toMatchObject({ status: 'ready', saveFailed: true });

  const { promise, reject } = Promise.withResolvers<void>();
  jest.mocked(AsyncStorage.setItem).mockReturnValueOnce(promise);
  const saving = store.dispatch(toggleFavourite(sriLanka));
  expect(selectIsFavourite(store.getState(), 'LK')).toBe(true);
  await store.dispatch(toggleFavourite(japan));
  expect(selectIsFavourite(store.getState(), 'JP')).toBe(false);
  store.dispatch(sessionCleared());
  store.dispatch(sessionRestored({ ...profile, id: 2 }));
  await waitForHydration();
  reject(new Error('Late write failure'));
  await saving;

  expect(store.getState().favourites).toMatchObject({
    ownerId: 2, status: 'ready', entries: {}, saveFailed: false,
  });
});

test('accepts exactly 300 characters and preserves internal line breaks when trimming', () => {
  expect(noteSchema.parse('x'.repeat(NOTE_MAX_LENGTH))).toHaveLength(300);
  expect(noteSchema.safeParse('x'.repeat(NOTE_MAX_LENGTH + 1)).success).toBe(false);
  expect(noteSchema.parse('  First line\nSecond line  ')).toBe('First line\nSecond line');
});

test('ignores late hydration for the previous account and retries a native read error safely', async () => {
  const slow = Promise.withResolvers<string | null>();
  const started = Promise.withResolvers<void>();
  await writeFavourites(2, [{ ...entry, country: japan }]);
  jest.mocked(AsyncStorage.getItem)
    .mockImplementationOnce(() => {
      started.resolve();
      return slow.promise;
    })
    .mockRejectedValueOnce(new Error('Native storage unavailable'));

  store.dispatch(sessionRestored(profile));
  await started.promise;
  store.dispatch(sessionCleared());
  store.dispatch(sessionRestored({ ...profile, id: 2 }));
  await waitForHydration();
  expect(store.getState().favourites).toMatchObject({ ownerId: 2, status: 'load-failed' });

  await store.dispatch(hydrateFavourites());
  expect(selectIsFavourite(store.getState(), 'JP')).toBe(true);
  slow.resolve(JSON.stringify({ version: 1, entries: [entry] }));
  await readFavourites(1);
  expect(selectIsFavourite(store.getState(), 'LK')).toBe(false);
  expect(selectIsFavourite(store.getState(), 'JP')).toBe(true);
  expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
});

test('updates only the note, restores it for its owner, and clears it without removing the favourite or photo reference', async () => {
  const photoFilename = 'travel-photo.jpg';
  await writeFavourites(1, [{ ...entry, photoFilename }]);
  store.dispatch(sessionRestored(profile));
  await waitForHydration();

  await expect(store.dispatch(saveFavouriteNote('JP', 'No saved Japan entry'))).resolves.toBe(false);
  await expect(store.dispatch(saveFavouriteNote('LK', '  Tea country\nTake the train  '))).resolves.toBe(true);
  await expect(readFavourites(1)).resolves.toEqual([expect.objectContaining({
    note: 'Tea country\nTake the train', photoFilename, country: sriLanka, addedAt: entry.addedAt,
  })]);
  const writeCount = jest.mocked(AsyncStorage.setItem).mock.calls.length;
  await expect(store.dispatch(saveFavouriteNote('LK', 'x'.repeat(NOTE_MAX_LENGTH + 1)))).resolves.toBe(false);
  expect(AsyncStorage.setItem).toHaveBeenCalledTimes(writeCount);

  store.dispatch(sessionCleared());
  store.dispatch(sessionRestored({ ...profile, id: 2 }));
  await waitForHydration();
  expect(selectFavouriteEntry(store.getState(), 'LK')).toBeUndefined();
  store.dispatch(sessionCleared());
  store.dispatch(sessionRestored(profile));
  await waitForHydration();
  expect(selectFavouriteEntry(store.getState(), 'LK')?.note).toBe('Tea country\nTake the train');

  await expect(store.dispatch(saveFavouriteNote('LK', '   '))).resolves.toBe(true);
  const [restored] = await readFavourites(1);
  expect(restored).not.toHaveProperty('note');
  expect(restored).toMatchObject({ photoFilename, country: sriLanka });
});
