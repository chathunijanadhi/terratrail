import { act, render, screen, userEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking, Platform } from 'react-native';
import { Provider } from 'react-redux';

import { store } from '../src/app/store';
import { sessionCleared, sessionRestored } from '../src/features/auth/authSlice';
import { readFavourites, writeFavourites } from '../src/features/favourites/favouritesStorage';
import { selectFavouriteEntry } from '../src/features/favourites/favouritesSlice';
import { toggleFavourite } from '../src/features/favourites/favouritesSync';
import { JournalPhoto } from '../src/features/journal/JournalPhoto';
import { pickJournalPhoto } from '../src/features/journal/photoPicker';
import {
  discardJournalPhotoDraft, discardSavedJournalPhoto, getSavedJournalPhotoUri, prepareSavedJournalPhoto, storeJournalPhotoDraft,
} from '../src/features/journal/photoStorage';

jest.mock('../src/features/journal/photoPicker', () => ({ pickJournalPhoto: jest.fn() }));
jest.mock('../src/features/journal/photoStorage', () => ({
  discardJournalPhotoDraft: jest.fn(),
  discardSavedJournalPhoto: jest.fn(),
  getSavedJournalPhotoUri: jest.fn(),
  prepareSavedJournalPhoto: jest.fn(),
  reconcileSavedJournalPhotos: jest.fn(),
  serializeJournalPhotos: jest.requireActual('../src/features/journal/photoStorage').serializeJournalPhotos,
  storeJournalPhotoDraft: jest.fn(),
}));

const profile = { id: 1, username: 'demo', firstName: 'Demo', lastName: 'Traveller', email: 'demo@example.com' };
const saved = {
  country: { code: 'LK', name: 'Sri Lanka', region: 'Asia', capital: null, flagUrl: null },
  addedAt: '2026-12-11T00:00:00.000Z',
  updatedAt: '2026-12-11T00:00:00.000Z',
  note: 'Keep this note',
};
const picked = { uri: 'file:///cache/picked.jpg', width: 1800, height: 900 };
const first = { ownerId: 1, filename: 'photo-AAAAAAAAAAAAAAAAAAAAA.jpg', uri: 'file:///documents/first.jpg' };
const second = { ownerId: 1, filename: 'photo-BBBBBBBBBBBBBBBBBBBBB.jpg', uri: 'file:///documents/second.jpg' };

async function openPhotoControls(filename?: string) {
  await writeFavourites(1, [{ ...saved, ...(filename ? { photoFilename: filename } : {}) }]);
  return restorePhotoControls();
}

async function restorePhotoControls() {
  store.dispatch(sessionRestored(profile));
  return render(<Provider store={store}><JournalPhoto countryCode="LK" /></Provider>);
}

beforeEach(async () => {
  store.dispatch(sessionCleared());
  await AsyncStorage.clear();
  jest.mocked(pickJournalPhoto).mockReset();
  jest.mocked(storeJournalPhotoDraft).mockReset();
  jest.mocked(discardJournalPhotoDraft).mockReset();
  jest.mocked(discardSavedJournalPhoto).mockReset();
  jest.mocked(getSavedJournalPhotoUri).mockReset().mockReturnValue(null);
  jest.mocked(prepareSavedJournalPhoto).mockReset();
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('shows photo actions only for a signed-in account’s saved country', async () => {
  await render(<Provider store={store}><JournalPhoto countryCode="LK" /></Provider>);
  expect(screen.queryByRole('button', { name: 'Take photo' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Choose from gallery' })).toBeNull();
});

test('allows browser file selection and saving without exposing the native camera', async () => {
  jest.replaceProperty(Platform, 'OS', 'web');
  jest.mocked(pickJournalPhoto).mockResolvedValueOnce({ status: 'selected', photo: picked });
  jest.mocked(storeJournalPhotoDraft).mockResolvedValueOnce(first);
  jest.mocked(prepareSavedJournalPhoto).mockResolvedValueOnce(second.filename);
  jest.mocked(getSavedJournalPhotoUri).mockReturnValue(second.uri);
  const user = userEvent.setup();
  await openPhotoControls();

  await user.press(await screen.findByRole('button', { name: 'Choose a photo' }));
  expect(screen.queryByRole('button', { name: 'Take photo' })).toBeNull();
  expect(pickJournalPhoto).toHaveBeenCalledWith('gallery');
  expect(await screen.findByLabelText('Travel photo draft')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Save photo' }));
  expect(await screen.findByLabelText('Saved travel photo')).toBeOnTheScreen();
  expect(await readFavourites(1)).toEqual([expect.objectContaining({ note: saved.note, photoFilename: second.filename })]);
});

test('preserves the current draft on cancel or failure and cleans up after a successful replacement', async () => {
  jest.mocked(pickJournalPhoto)
    .mockResolvedValueOnce({ status: 'selected', photo: picked })
    .mockResolvedValueOnce({ status: 'cancelled' })
    .mockResolvedValueOnce({ status: 'selected', photo: picked })
    .mockResolvedValueOnce({ status: 'selected', photo: picked });
  jest.mocked(storeJournalPhotoDraft)
    .mockResolvedValueOnce(first)
    .mockRejectedValueOnce(new Error('File copy failed'))
    .mockResolvedValueOnce(second);
  const { unmount } = await openPhotoControls();
  const user = userEvent.setup();

  await user.press(await screen.findByRole('button', { name: 'Choose from gallery' }));
  expect(await screen.findByLabelText('Travel photo draft')).toBeOnTheScreen();
  expect(storeJournalPhotoDraft).toHaveBeenCalledWith(1, picked);
  await user.press(screen.getByRole('button', { name: 'Retake photo' }));
  expect(screen.getByLabelText('Travel photo draft')).toBeOnTheScreen();
  expect(discardJournalPhotoDraft).not.toHaveBeenCalled();

  await user.press(screen.getByRole('button', { name: 'Choose another photo' }));
  expect(await screen.findByText('Could not prepare the photo. Try again or choose another image.')).toBeOnTheScreen();
  expect(screen.getByLabelText('Travel photo draft')).toBeOnTheScreen();
  expect(discardJournalPhotoDraft).not.toHaveBeenCalled();

  await user.press(screen.getByRole('button', { name: 'Choose another photo' }));
  expect(screen.getByLabelText('Travel photo draft')).toBeOnTheScreen();
  expect(discardJournalPhotoDraft).toHaveBeenCalledWith(first);
  expect(await readFavourites(1)).toEqual([saved]);
  await unmount();
  expect(discardJournalPhotoDraft).toHaveBeenLastCalledWith(second);
});

test('offers Settings for camera permission and can discard a draft independently of the saved note', async () => {
  const settings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
  jest.mocked(pickJournalPhoto)
    .mockResolvedValueOnce({ status: 'error', issue: { message: 'Camera access is off.', offerSettings: true } })
    .mockResolvedValueOnce({ status: 'selected', photo: picked });
  jest.mocked(storeJournalPhotoDraft).mockResolvedValueOnce(first);
  const user = userEvent.setup();
  await openPhotoControls();

  await user.press(await screen.findByRole('button', { name: 'Take photo' }));
  await user.press(await screen.findByRole('button', { name: 'Open Settings' }));
  expect(settings).toHaveBeenCalledTimes(1);
  await user.press(screen.getByRole('button', { name: 'Choose from gallery' }));
  await user.press(await screen.findByRole('button', { name: 'Discard photo draft' }));
  expect(screen.queryByLabelText('Travel photo draft')).toBeNull();
  expect(discardJournalPhotoDraft).toHaveBeenCalledWith(first);
  expect(await readFavourites(1)).toEqual([saved]);
});

test('ignores a late selection after its owner signs out', async () => {
  const { promise, resolve } = Promise.withResolvers<Awaited<ReturnType<typeof pickJournalPhoto>>>();
  jest.mocked(pickJournalPhoto).mockReturnValueOnce(promise);
  const user = userEvent.setup();
  await openPhotoControls();

  await user.press(await screen.findByRole('button', { name: 'Choose from gallery' }));
  await act(async () => {
    store.dispatch(sessionCleared());
    resolve({ status: 'selected', photo: picked });
  });
  expect(storeJournalPhotoDraft).not.toHaveBeenCalled();
  expect(screen.queryByLabelText('Travel photo draft')).toBeNull();
});

test('stores a relative filename and restores the saved photo with its note after session reload', async () => {
  jest.mocked(pickJournalPhoto).mockResolvedValueOnce({ status: 'selected', photo: picked });
  jest.mocked(storeJournalPhotoDraft).mockResolvedValueOnce(first);
  jest.mocked(prepareSavedJournalPhoto).mockResolvedValueOnce(second.filename);
  jest.mocked(getSavedJournalPhotoUri).mockReturnValue(second.uri);
  const user = userEvent.setup();
  const { unmount } = await openPhotoControls();

  await user.press(await screen.findByRole('button', { name: 'Choose from gallery' }));
  await user.press(await screen.findByRole('button', { name: 'Save photo' }));
  expect(await screen.findByLabelText('Saved travel photo')).toBeOnTheScreen();
  expect(await readFavourites(1)).toEqual([expect.objectContaining({ note: saved.note, photoFilename: second.filename })]);
  expect(discardJournalPhotoDraft).toHaveBeenCalledWith(first);

  await unmount();
  store.dispatch(sessionCleared());
  await restorePhotoControls();
  expect(await screen.findByLabelText('Saved travel photo')).toBeOnTheScreen();
  expect(getSavedJournalPhotoUri).toHaveBeenLastCalledWith(1, second.filename);
});

test('keeps the old saved photo and retryable draft on a write failure, then replaces it safely', async () => {
  jest.mocked(pickJournalPhoto).mockResolvedValueOnce({ status: 'selected', photo: picked });
  jest.mocked(storeJournalPhotoDraft).mockResolvedValueOnce(second);
  jest.mocked(prepareSavedJournalPhoto).mockResolvedValue(second.filename);
  jest.mocked(getSavedJournalPhotoUri).mockImplementation((_owner, filename) => filename === first.filename ? first.uri : second.uri);
  const user = userEvent.setup();
  await openPhotoControls(first.filename);
  await user.press(await screen.findByRole('button', { name: 'Choose another photo' }));
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Storage full'));
  await user.press(await screen.findByRole('button', { name: 'Save photo' }));
  expect(await screen.findByText('Could not save the photo. Your draft is still here. Try again.')).toBeOnTheScreen();
  expect(screen.getByLabelText('Travel photo draft')).toBeOnTheScreen();
  expect(discardSavedJournalPhoto).toHaveBeenCalledTimes(1);
  expect(discardSavedJournalPhoto).toHaveBeenCalledWith(1, second.filename);
  expect((await readFavourites(1))[0]?.photoFilename).toBe(first.filename);

  await user.press(screen.getByRole('button', { name: 'Save photo' }));
  expect(await screen.findByLabelText('Saved travel photo')).toBeOnTheScreen();
  expect(discardSavedJournalPhoto).toHaveBeenLastCalledWith(1, first.filename);
  expect((await readFavourites(1))[0]?.photoFilename).toBe(second.filename);
});

test('allows removal of a missing photo and keeps its reference if the write fails', async () => {
  const user = userEvent.setup();
  await openPhotoControls(first.filename);
  expect(await screen.findByText('The saved photo is unavailable. You can replace or remove it.')).toBeOnTheScreen();

  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Storage unavailable'));
  await user.press(screen.getByRole('button', { name: 'Remove photo' }));
  expect(await screen.findByText('Could not remove the photo. Try again.')).toBeOnTheScreen();
  expect(discardSavedJournalPhoto).not.toHaveBeenCalled();
  expect((await readFavourites(1))[0]?.photoFilename).toBe(first.filename);

  await user.press(screen.getByRole('button', { name: 'Remove photo' }));
  await waitFor(() => expect(discardSavedJournalPhoto).toHaveBeenCalledWith(1, first.filename));
  const [entry] = await readFavourites(1);
  expect(entry?.note).toBe(saved.note);
  expect(entry).not.toHaveProperty('photoFilename');
});

test('only deletes an attachment after confirmed favourite removal is written', async () => {
  await openPhotoControls(first.filename);
  await screen.findByRole('button', { name: 'Remove photo' });
  const entry = selectFavouriteEntry(store.getState(), 'LK');
  const write = Promise.withResolvers<void>();
  const setItem = jest.mocked(AsyncStorage.setItem).getMockImplementation()!;

  await act(async () => { await store.dispatch(toggleFavourite(saved.country)); });
  expect((await readFavourites(1))[0]?.photoFilename).toBe(first.filename);
  jest.mocked(AsyncStorage.setItem).mockImplementationOnce(async (...args) => {
    await write.promise;
    await setItem(...args);
  });
  let removal: Promise<void> | undefined;
  await act(async () => {
    removal = store.dispatch(toggleFavourite(saved.country, entry));
  });
  expect(discardSavedJournalPhoto).not.toHaveBeenCalled();
  await act(async () => {
    write.resolve();
    await removal;
  });
  expect(discardSavedJournalPhoto).toHaveBeenCalledWith(1, first.filename);
  expect(await readFavourites(1)).toEqual([]);
});

test('discards an unused copy when the account changes during photo preparation', async () => {
  const copy = Promise.withResolvers<string>();
  jest.mocked(pickJournalPhoto).mockResolvedValueOnce({ status: 'selected', photo: picked });
  jest.mocked(storeJournalPhotoDraft).mockResolvedValueOnce(second);
  jest.mocked(prepareSavedJournalPhoto).mockReturnValueOnce(copy.promise);
  const user = userEvent.setup();
  await openPhotoControls(first.filename);
  await user.press(await screen.findByRole('button', { name: 'Choose another photo' }));
  await user.press(await screen.findByRole('button', { name: 'Save photo' }));
  await waitFor(() => expect(prepareSavedJournalPhoto).toHaveBeenCalledWith(second));

  await act(async () => {
    store.dispatch(sessionCleared());
    store.dispatch(sessionRestored({ ...profile, id: 2 }));
  });
  expect(discardJournalPhotoDraft).not.toHaveBeenCalled();
  await act(async () => { copy.resolve(second.filename); });

  expect(discardSavedJournalPhoto).toHaveBeenCalledTimes(1);
  expect(discardSavedJournalPhoto).toHaveBeenCalledWith(1, second.filename);
  expect(discardJournalPhotoDraft).toHaveBeenCalledWith(second);
  expect((await readFavourites(1))[0]?.photoFilename).toBe(first.filename);
  expect(await readFavourites(2)).toEqual([]);
});

test('keeps a draft open through failed favourite removal and discards it after a successful retry', async () => {
  jest.mocked(pickJournalPhoto).mockResolvedValueOnce({ status: 'selected', photo: picked });
  jest.mocked(storeJournalPhotoDraft).mockResolvedValueOnce(second);
  const user = userEvent.setup();
  await openPhotoControls(first.filename);
  await user.press(await screen.findByRole('button', { name: 'Choose another photo' }));
  expect(await screen.findByLabelText('Travel photo draft')).toBeOnTheScreen();
  const entry = selectFavouriteEntry(store.getState(), 'LK');

  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Storage unavailable'));
  await act(async () => { await store.dispatch(toggleFavourite(saved.country, entry)); });
  expect(screen.getByLabelText('Travel photo draft')).toBeOnTheScreen();
  expect(discardJournalPhotoDraft).not.toHaveBeenCalled();
  expect(discardSavedJournalPhoto).not.toHaveBeenCalled();

  await act(async () => { await store.dispatch(toggleFavourite(saved.country, entry)); });
  expect(screen.queryByLabelText('Travel photo draft')).toBeNull();
  expect(discardJournalPhotoDraft).toHaveBeenCalledWith(second);
  expect(discardSavedJournalPhoto).toHaveBeenCalledWith(1, first.filename);
});

test('keeps the saved attachment when camera access is denied or gallery selection is cancelled', async () => {
  jest.mocked(pickJournalPhoto)
    .mockResolvedValueOnce({ status: 'error', issue: { message: 'Camera access is off.', offerSettings: true } })
    .mockResolvedValueOnce({ status: 'cancelled' });
  jest.mocked(getSavedJournalPhotoUri).mockReturnValue(first.uri);
  const user = userEvent.setup();
  await openPhotoControls(first.filename);
  await user.press(await screen.findByRole('button', { name: 'Retake photo' }));
  expect(await screen.findByRole('button', { name: 'Open Settings' })).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Choose another photo' }));
  expect(screen.getByLabelText('Saved travel photo')).toBeOnTheScreen();
  expect(storeJournalPhotoDraft).not.toHaveBeenCalled();
  expect(discardSavedJournalPhoto).not.toHaveBeenCalled();
  expect((await readFavourites(1))[0]?.photoFilename).toBe(first.filename);
});
