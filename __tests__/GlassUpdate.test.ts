import AsyncStorage from '@react-native-async-storage/async-storage';
import { cachedResponse, rememberResponse } from '../src/features/countries/publicCache';
import { saveRegistration, readStoredSession, clearSessionTokens } from '../src/features/auth/sessionStorage';
jest.mock('../src/features/auth/sessionStorageBackend', () => jest.requireActual('../src/features/auth/sessionStorageBackend.web'));

test('keeps the public list and the twenty most recent detail records', async () => {
  await AsyncStorage.clear();
  rememberResponse('/countries', ['LK']);
  for (let i=0; i<21; i++) rememberResponse('/alpha/' + i, {i});
  expect(await cachedResponse('/countries')).toEqual(['LK']);
  expect(await cachedResponse('/alpha/0')).toBeUndefined();
  expect(await cachedResponse('/alpha/20')).toEqual({i:20});
});

test('a temporary registration contains only profile fields and ends on sign-out', async () => {
  const profile = {id: 2 ** 48, username: 'traveller', firstName: 'A', lastName: 'B', email: 'a@example.org'};
  const input = {...profile, password: 'private-input'};
  await saveRegistration(input);
  expect(await readStoredSession()).toEqual({kind:'registration', profile});
  await clearSessionTokens();
  expect(await readStoredSession()).toBeNull();
});
