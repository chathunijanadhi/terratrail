import { act, render, screen, userEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
import { Provider } from 'react-redux';

import { store } from '../src/app/store';
import { sessionCleared, sessionRestored } from '../src/features/auth/authSlice';
import { readFavourites, writeFavourites } from '../src/features/favourites/favouritesStorage';
import { JournalPhoto } from '../src/features/journal/JournalPhoto';
import { pickJournalPhoto } from '../src/features/journal/photoPicker';
import { discardJournalPhotoDraft, storeJournalPhotoDraft } from '../src/features/journal/photoStorage';

jest.mock('../src/features/journal/photoPicker', () => ({ pickJournalPhoto: jest.fn() }));
jest.mock('../src/features/journal/photoStorage', () => ({
  discardJournalPhotoDraft: jest.fn(),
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

async function openPhotoControls() {
  await writeFavourites(1, [saved]);
  store.dispatch(sessionRestored(profile));
  return render(<Provider store={store}><JournalPhoto countryCode="LK" /></Provider>);
}

beforeEach(async () => {
  store.dispatch(sessionCleared());
  await AsyncStorage.clear();
  jest.mocked(pickJournalPhoto).mockReset();
  jest.mocked(storeJournalPhotoDraft).mockReset();
  jest.mocked(discardJournalPhotoDraft).mockReset();
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('shows photo actions only for a signed-in account’s saved country', async () => {
  await render(<Provider store={store}><JournalPhoto countryCode="LK" /></Provider>);
  expect(screen.queryByRole('button', { name: 'Take photo' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Choose from gallery' })).toBeNull();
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
