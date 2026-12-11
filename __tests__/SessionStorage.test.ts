import * as SecureStore from 'expo-secure-store';

import {
  clearSessionTokens,
  readSessionTokens,
  saveSessionTokens,
} from '../src/features/auth/sessionStorage';

jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'device-only',
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const tokens = { accessToken: 'mock-access-token', refreshToken: 'mock-refresh-token' };
const key = 'terratrail.auth.tokens.v1';
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const setItem = jest.mocked(SecureStore.setItemAsync);
const getItem = jest.mocked(SecureStore.getItemAsync);
const deleteItem = jest.mocked(SecureStore.deleteItemAsync);

afterEach(() => {
  jest.resetAllMocks();
});

test('saves and reads the token pair as one device-only entry, excluding extra fields', async () => {
  setItem.mockResolvedValueOnce(undefined);
  getItem.mockResolvedValueOnce(JSON.stringify({ ...tokens, password: 'extra-stored-field' }));
  const payload = { ...tokens, password: 'extra-input-field' };

  await saveSessionTokens(payload);
  expect(setItem).toHaveBeenCalledTimes(1);
  expect(setItem).toHaveBeenCalledWith(key, JSON.stringify(tokens), options);
  await expect(readSessionTokens()).resolves.toEqual(tokens);
  expect(getItem).toHaveBeenCalledWith(key, options);
});

test('returns null for a missing entry', async () => {
  getItem.mockResolvedValueOnce(null);

  await expect(readSessionTokens()).resolves.toBeNull();
});

test.each([
  ['malformed JSON', 'invalid data'],
  ['an incomplete pair', JSON.stringify({ accessToken: tokens.accessToken })],
])('reports %s as an invalid saved session', async (_label, value) => {
  getItem.mockResolvedValueOnce(value);

  await expect(readSessionTokens()).rejects.toMatchObject({ code: 'invalid-session' });
});

test('rejects blank tokens before writing to SecureStore', async () => {
  await expect(saveSessionTokens({ ...tokens, refreshToken: ' ' })).rejects.toMatchObject({
    code: 'invalid-tokens',
  });
  expect(setItem).not.toHaveBeenCalled();
});

test('clears the whole pair after an earlier pending save finishes', async () => {
  const { promise, resolve } = Promise.withResolvers<void>();
  setItem.mockReturnValueOnce(promise);
  deleteItem.mockResolvedValueOnce(undefined);
  const saving = saveSessionTokens(tokens);
  const clearing = clearSessionTokens();

  await Promise.resolve();
  expect(setItem).toHaveBeenCalledTimes(1);
  expect(deleteItem).not.toHaveBeenCalled();

  resolve();
  await Promise.all([saving, clearing]);
  expect(deleteItem).toHaveBeenCalledWith(key, options);
});

test('maps native failures to safe errors and continues processing later requests', async () => {
  setItem.mockRejectedValueOnce(new Error('native diagnostic'));
  getItem.mockRejectedValueOnce(new Error('native diagnostic')).mockResolvedValueOnce(null);
  deleteItem.mockRejectedValueOnce(new Error('native diagnostic'));

  await expect(saveSessionTokens(tokens)).rejects.toMatchObject({
    code: 'write-failed',
    message: 'Could not save the session securely.',
  });
  await expect(readSessionTokens()).rejects.toMatchObject({ code: 'read-failed' });
  await expect(clearSessionTokens()).rejects.toMatchObject({ code: 'clear-failed' });
  await expect(readSessionTokens()).resolves.toBeNull();
});
