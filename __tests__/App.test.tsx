import { act, fireEvent, render, screen, userEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Alert, Keyboard } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import App from '../App';
import { developmentPreviewEnabled } from '../src/app/developmentPreview';
import { closePreview, openPreview, store } from '../src/app/store';
import { sessionCleared } from '../src/features/auth/authSlice';
import { classroomRestricted, matchesConfiguredAccount } from '../src/features/auth/demoLogin';
import { countriesApi } from '../src/features/countries/countriesApi';
import { CountryDetailsScreen } from '../src/features/countries/CountryDetailsScreen';
import { readFavourites, writeFavourites } from '../src/features/favourites/favouritesStorage';

jest.mock('../src/app/developmentPreview', () => ({ developmentPreviewEnabled: jest.fn(() => true) }));

jest.mock('../src/features/auth/demoLogin', () => ({
  ...jest.requireActual('../src/features/auth/demoLogin'),
  classroomRestricted: jest.fn(() => false), matchesConfiguredAccount: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'device-only',
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('expo-crypto', () => ({
  ...jest.requireActual('expo-crypto'),
  randomUUID: () => 'c9288256-8903-4580-ab86-497baa9e54fd',
}));

const getStorageItem = jest.mocked(AsyncStorage.getItem).getMockImplementation()!;

const profile = {
  id: 1,
  username: 'traveller',
  firstName: 'Demo',
  lastName: 'Traveller',
  email: 'traveller@example.com',
};
const tokens = { accessToken: 'mock-access-token', refreshToken: 'mock-refresh-token' };
const registration = {
  firstName: 'Samira',
  lastName: 'Perera',
  username: 'samira_24',
  email: 'samira@example.com',
  password: 'Coast2024',
};
const sriLanka = {
  alpha2Code: 'LK', name: 'Sri Lanka', capital: 'Sri Jayawardenepura Kotte', region: 'Asia',
};
const ivoryCoast = {
  alpha2Code: 'CI', name: 'Côte d’Ivoire', capital: 'Yamoussoukro', region: 'Africa',
};
const countryList = [sriLanka, ivoryCoast];
const savedEntry = {
  country: { code: 'LK', name: sriLanka.name, capital: sriLanka.capital, region: sriLanka.region, flagUrl: null },
  addedAt: '2026-12-11T00:00:00.000Z',
  updatedAt: '2026-12-11T00:00:00.000Z',
};
const sriLankaDetail = {
  ...sriLanka,
  capital: 'Colombo',
  population: 21919000,
  area: 65610,
  languages: [{ name: 'Tamil' }, { name: 'Sinhalese' }],
  currencies: [{ code: 'LKR', name: 'Sri Lankan rupee' }],
};

function json(data: unknown) {
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
}

async function fillRegistration(email: string, confirmation: string) {
  await fireEvent.changeText(await screen.findByLabelText('First name'), registration.firstName);
  await fireEvent.changeText(screen.getByLabelText('Last name'), registration.lastName);
  await fireEvent.changeText(screen.getByLabelText('Username'), registration.username);
  await fireEvent.changeText(screen.getByLabelText('Email'), email);
  await fireEvent.changeText(screen.getByLabelText('Password'), registration.password);
  await fireEvent.changeText(screen.getByLabelText('Confirm password'), confirmation);
}

beforeEach(async () => {
  store.dispatch(closePreview());
  store.dispatch(sessionCleared());
  await AsyncStorage.clear();
  jest.clearAllMocks();
  jest.mocked(developmentPreviewEnabled).mockReturnValue(true);
  jest.mocked(classroomRestricted).mockReturnValue(false);
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
  jest.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    if (input instanceof Request && new URL(input.url).origin === 'https://countries.dev') {
      const path = new URL(input.url).pathname;
      if (path === '/countries') {
        return json(countryList);
      }
      if (path === '/alpha/LK') {
        return json(sriLankaDetail);
      }
    }
    throw new Error('Unexpected request in app test');
  });
});

afterEach(() => {
  store.dispatch(countriesApi.util.resetApiState());
  jest.restoreAllMocks();
  jest.mocked(SecureStore.setItemAsync).mockReset();
  jest.mocked(SecureStore.getItemAsync).mockReset();
  jest.mocked(SecureStore.deleteItemAsync).mockReset();
  jest.mocked(AsyncStorage.getItem).mockImplementation(getStorageItem);
});

test('validates the saved session before opening Home and clears it on sign-out', async () => {
  const { promise, resolve } = Promise.withResolvers<Response>();
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(tokens));
  const remove = jest.mocked(SecureStore.deleteItemAsync)
    .mockRejectedValueOnce(new Error('native write failure'))
    .mockResolvedValueOnce(undefined);
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockReturnValueOnce(promise);
  const user = userEvent.setup();

  await render(<App />);
  expect(screen.getByText('Checking saved session…')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();
  expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/auth/me', expect.objectContaining({
    method: 'GET',
    headers: expect.objectContaining({ Authorization: `Bearer ${tokens.accessToken}` }),
  }));

  await act(async () => { resolve(new Response(JSON.stringify(profile))); });
  expect(await screen.findByRole('button', { name: 'Open profile for Demo' })).toBeOnTheScreen();
  await user.press(screen.getByLabelText('Profile'));
  expect(await screen.findByRole('header', { name: 'Demo Traveller' })).toBeOnTheScreen();
  expect(screen.getByText(profile.email)).toBeOnTheScreen();

  await user.press(screen.getByRole('button', { name: 'Sign out' }));
  expect(await screen.findByText('Could not remove the saved session. Try signing out again.')).toBeOnTheScreen();
  expect(store.getState().auth).toEqual({ status: 'signed-in', profile });

  await user.press(screen.getByRole('button', { name: 'Sign out' }));
  expect(await screen.findByRole('header', { name: 'Welcome back to TerraTrail' })).toBeOnTheScreen();
  expect(remove).toHaveBeenCalledTimes(2);
  expect(remove).toHaveBeenLastCalledWith('terratrail.auth.tokens.v1', expect.any(Object));
  expect(store.getState().auth).toEqual({ status: 'signed-out' });
});

test('refreshes rejected access tokens once and validates the renewed session', async () => {
  const renewed = { accessToken: 'renewed-access', refreshToken: 'renewed-refresh' };
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(tokens));
  jest.mocked(SecureStore.setItemAsync).mockResolvedValue(undefined);
  const fetchMock = jest.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(new Response(JSON.stringify(renewed)))
    .mockResolvedValueOnce(new Response(JSON.stringify(profile)));

  await render(<App />);
  expect(await screen.findByRole('button', { name: 'Open profile for Demo' })).toBeOnTheScreen();
  expect(fetchMock.mock.calls.filter(([input]) => typeof input === 'string')).toHaveLength(3);
  expect(fetchMock).toHaveBeenNthCalledWith(2, 'https://dummyjson.com/auth/refresh', expect.objectContaining({
    body: JSON.stringify({ refreshToken: tokens.refreshToken }),
  }));
  expect(fetchMock).toHaveBeenNthCalledWith(3, 'https://dummyjson.com/auth/me', expect.objectContaining({
    headers: expect.objectContaining({ Authorization: `Bearer ${renewed.accessToken}` }),
  }));
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
    'terratrail.auth.tokens.v1', JSON.stringify(renewed), expect.any(Object),
  );
});

test('clears rejected refresh tokens and explains why Login is required', async () => {
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(tokens));
  jest.mocked(SecureStore.deleteItemAsync).mockResolvedValue(undefined);
  const fetchMock = jest.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(new Response(null, { status: 403 }));

  await render(<App />);
  expect(await screen.findByText('Your saved session is no longer valid. Sign in again.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
  expect(fetchMock.mock.calls.filter(([input]) => typeof input === 'string')).toHaveLength(2);
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
});

test('discards a malformed stored session without sending it to DummyJSON', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch');
  jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(JSON.stringify({ accessToken: 'incomplete' }));
  jest.mocked(SecureStore.deleteItemAsync).mockResolvedValueOnce(undefined);

  await render(<App />);
  expect(await screen.findByText('Your saved session is no longer valid. Sign in again.')).toBeOnTheScreen();
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(1);
  expect(fetchMock).not.toHaveBeenCalled();
});

test('keeps saved tokens after a transient startup failure and restores them on retry', async () => {
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(tokens));
  const fetchMock = jest.spyOn(globalThis, 'fetch')
    .mockRejectedValueOnce(new TypeError('Offline'))
    .mockResolvedValueOnce(new Response(JSON.stringify(profile)));
  const user = userEvent.setup();

  await render(<App />);
  expect(await screen.findByText('Could not restore session')).toBeOnTheScreen();
  expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
  expect(screen.queryByLabelText('Home')).toBeNull();
  await user.press(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByRole('button', { name: 'Open profile for Demo' })).toBeOnTheScreen();
  expect(fetchMock.mock.calls.filter(([input]) => typeof input === 'string')).toHaveLength(2);
});

test('opens the registration form from Login and returns to Login', async () => {
  const user = userEvent.setup();
  await render(<App />);

  expect(screen.getByRole('header', { name: 'Welcome back to TerraTrail' })).toBeOnTheScreen();
  await user.press(screen.getByRole('link', { name: 'Create an account' }));
  expect(await screen.findByRole('header', { name: 'Start your journey.' })).toBeOnTheScreen();
  expect(screen.getByText(/temporary travel profile/i)).toBeOnTheScreen();
  await user.press(screen.getByRole('link', { name: 'Back to sign in' }));
  expect(await screen.findByRole('header', { name: 'Welcome back to TerraTrail' })).toBeOnTheScreen();
});

test('validates registration and opens the temporary travel profile after a successful simulation', async () => {
  const { promise, resolve } = Promise.withResolvers<Response>();
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockReturnValueOnce(promise);
  const user = userEvent.setup();
  await render(<App />);
  await user.press(screen.getByRole('link', { name: 'Create an account' }));

  await fillRegistration('samira@', 'Coast2025');
  await user.press(screen.getByRole('button', { name: 'Register' }));

  expect(await screen.findByText('Enter a valid email address.')).toBeOnTheScreen();
  expect(screen.getByText('Passwords must match.')).toBeOnTheScreen();
  expect(screen.getByLabelText('Confirm password')).toHaveProp('secureTextEntry', true);
  expect(fetchMock).not.toHaveBeenCalled();

  await fireEvent.changeText(screen.getByLabelText('Email'), registration.email);
  await fireEvent.changeText(screen.getByLabelText('Confirm password'), registration.password);
  await user.press(screen.getByRole('button', { name: 'Register' }));

  const submitting = await screen.findByRole('button', { name: 'Submitting…' });
  expect(submitting).toBeDisabled();
  await user.press(submitting);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/users/add', expect.objectContaining({
    method: 'POST',
    body: JSON.stringify(registration),
  }));

  await act(async () => { resolve(new Response(JSON.stringify({ id: 209 }), { status: 201 })); });
  expect(await screen.findByRole('button', {name: 'Open profile for Samira'})).toBeOnTheScreen();
  expect(store.getState().auth).toMatchObject({status:'signed-in', profile: {username: registration.username}});
  expect(SecureStore.setItemAsync).toHaveBeenCalled();
});

test('reports a registration error and retains the form for retry', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 422 }));
  const user = userEvent.setup();
  await render(<App />);
  await user.press(screen.getByRole('link', { name: 'Create an account' }));
  await fillRegistration(registration.email, registration.password);
  await user.press(screen.getByRole('button', { name: 'Register' }));

  expect(await screen.findByRole('alert', {
    name: 'DummyJSON rejected the registration details.',
  })).toBeOnTheScreen();
  expect(screen.getByLabelText('Email')).toHaveDisplayValue(registration.email);
  expect(screen.getByRole('button', { name: 'Register' })).toBeEnabled();
  expect(store.getState().auth).toEqual({ status: 'signed-out' });
});

test('fills a suggested registration username and keeps it editable', async () => {
  const user = userEvent.setup();
  await render(<App />);
  await user.press(await screen.findByRole('link', { name: 'Create an account' }));
  await fireEvent.changeText(screen.getByLabelText('First name'), 'Émilie');
  await fireEvent.changeText(screen.getByLabelText('Last name'), 'Jones');
  await user.press(screen.getByRole('button', { name: 'emilie_jones' }));
  expect(screen.getByLabelText('Username')).toHaveDisplayValue('emilie_jones');
  await fireEvent.changeText(screen.getByLabelText('Username'), 'explorer');
  expect(screen.getByLabelText('Username')).toHaveDisplayValue('explorer');
});

test('opens the API-backed details screen from a featured destination', async () => {
  jest.mocked(fetch).mockResolvedValueOnce(json([
    ...countryList, { alpha2Code: 'JP', name: 'Japan', capital: 'Tokyo', region: 'Asia' },
  ]));
  const user = userEvent.setup();
  await render(<App />);
  await user.press(await screen.findByRole('button', { name: 'Preview main tabs' }));
  const featuredCountry = { name: 'Explore featured destination: Sri Lanka' };
  expect(await screen.findByRole('button', featuredCountry)).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText('Search countries'), 'Japan');
  expect(screen.queryByRole('header', { name: 'Featured destinations' })).toBeNull();
  await user.press(screen.getByRole('button', { name: 'Clear search' }));
  await user.press(await screen.findByRole('button', featuredCountry));
  expect(await screen.findByRole('header', { name: 'Sri Lanka' })).toBeOnTheScreen();
});

test('opens sign-in with empty fields and no credential shortcut', async () => {
  await render(<App />);
  expect(await screen.findByLabelText('Username')).toHaveDisplayValue('');
  expect(screen.getByLabelText('Password')).toHaveDisplayValue('');
  expect(screen.queryByText('Use demo account')).toBeNull();
});

test('shows field errors and keeps Login open when DummyJSON rejects credentials', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 400 }));
  const user = userEvent.setup();
  await render(<App />);

  const signIn = screen.getByRole('button', { name: 'Sign in' });
  await user.press(signIn);
  expect(await screen.findByText('Enter your username.')).toBeOnTheScreen();
  expect(screen.getByText('Enter your password.')).toBeOnTheScreen();
  expect(fetchMock).not.toHaveBeenCalled();

  await user.type(screen.getByLabelText('Username'), 'emilys');
  await user.type(screen.getByLabelText('Password'), 'incorrect');
  await user.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('alert', {
    name: 'The username or password is incorrect.',
  })).toBeOnTheScreen();
  expect(screen.queryByText('Enter your password.')).toBeNull();
  expect(screen.queryByLabelText('Home')).toBeNull();
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
});

test('opens Home only after both tokens are securely saved', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    new Response(JSON.stringify({ ...profile, ...tokens })),
  );
  const { promise: saving, resolve: finishSaving } = Promise.withResolvers<void>();
  jest.mocked(SecureStore.setItemAsync).mockReturnValueOnce(saving);
  const user = userEvent.setup();
  await render(<App />);

  await fireEvent.changeText(screen.getByLabelText('Username'), ' traveller ');
  await fireEvent.changeText(screen.getByLabelText('Password'), ' test password ');
  await user.press(screen.getByRole('button', { name: 'Sign in' }));

  await waitFor(() => expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
    'terratrail.auth.tokens.v1',
    JSON.stringify(tokens),
    expect.any(Object),
  ));
  expect(screen.getByRole('button', { name: 'Signing in…' })).toBeDisabled();
  expect(screen.queryByLabelText('Home')).toBeNull();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/auth/login', expect.objectContaining({
    body: JSON.stringify({ username: 'traveller', password: ' test password ' }),
  }));

  await act(async () => { finishSaving(); });
  expect(await screen.findByText('Sri Lanka')).toBeOnTheScreen();
  expect(screen.queryByLabelText('Password')).toBeNull();
  expect(store.getState().auth).toEqual({ status: 'signed-in', profile });
});

test('reports a storage failure and keeps the user on Login', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    new Response(JSON.stringify({ ...profile, ...tokens })),
  );
  jest.mocked(SecureStore.setItemAsync).mockRejectedValueOnce(new Error('native diagnostic'));
  const user = userEvent.setup();
  await render(<App />);

  await fireEvent.changeText(screen.getByLabelText('Username'), 'traveller');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'test password');
  await user.press(screen.getByRole('button', { name: 'Sign in' }));

  expect(await screen.findByRole('alert', {
    name: 'Could not save the session securely.',
  })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  expect(store.getState().auth).toEqual({ status: 'signed-out' });
  expect(screen.queryByLabelText('Home')).toBeNull();
});

test('keeps credentials out of the form and rejects an unmatched classroom pair before sending it', async () => {
  jest.mocked(classroomRestricted).mockReturnValue(true);
  jest.mocked(matchesConfiguredAccount).mockResolvedValue(false);
  const user = userEvent.setup();
  await render(<App />);
  expect(screen.getByLabelText('Password')).toHaveDisplayValue('');
  await fireEvent.changeText(screen.getByLabelText('Username'), 'traveller');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'incorrect');
  await user.press(screen.getByRole('button', {name:'Sign in'}));
  expect(await screen.findByText('The username or password is incorrect.')).toBeOnTheScreen();
  expect(fetch).not.toHaveBeenCalled();
});

test('signs in through DummyJSON demo account when a matched classroom alias is not a DummyJSON user', async () => {
  jest.mocked(classroomRestricted).mockReturnValue(true);
  jest.mocked(matchesConfiguredAccount).mockResolvedValue(true);
  const fetchMock = jest.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(null, { status: 400 }))
    .mockResolvedValueOnce(new Response(JSON.stringify({ ...profile, ...tokens })));
  const user = userEvent.setup();
  await render(<App />);

  await fireEvent.changeText(screen.getByLabelText('Username'), 'terratrail_demo');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'TrailDemo2026!');
  await user.press(screen.getByRole('button', { name: 'Sign in' }));

  expect(await screen.findByRole('button', { name: 'Open profile for Demo' })).toBeOnTheScreen();
  expect(fetchMock).toHaveBeenNthCalledWith(1, 'https://dummyjson.com/auth/login', expect.objectContaining({
    body: JSON.stringify({ username: 'terratrail_demo', password: 'TrailDemo2026!' }),
  }));
  expect(fetchMock).toHaveBeenNthCalledWith(2, 'https://dummyjson.com/auth/login', expect.objectContaining({
    body: JSON.stringify({ username: 'emilys', password: 'emilyspass' }),
  }));
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
    'terratrail.auth.tokens.v1',
    JSON.stringify(tokens),
    expect.any(Object),
  );
});

test('toggles password visibility without losing the entered text', async () => {
  const user = userEvent.setup();
  await render(<App />);

  await user.type(screen.getByLabelText('Password'), 'demo-password');
  expect(screen.getByLabelText('Password')).toHaveProp('secureTextEntry', true);
  await user.press(screen.getByRole('button', { name: 'Show password' }));
  expect(screen.getByLabelText('Password')).toHaveProp('secureTextEntry', false);
  expect(screen.getByLabelText('Password')).toHaveDisplayValue('demo-password');
  await user.press(screen.getByRole('button', { name: 'Hide password' }));
  expect(screen.getByLabelText('Password')).toHaveProp('secureTextEntry', true);
  expect(screen.getByLabelText('Password')).toHaveDisplayValue('demo-password');
});

test('requests detail data separately from the list and displays the country facts', async () => {
  const user = userEvent.setup();
  await render(<App />);

  await user.press(screen.getByRole('button', { name: 'Preview main tabs' }));
  await user.press(await screen.findByRole('button', { name: /^Sri Lanka,/ }));
  expect(await screen.findByRole('header', { name: 'Sri Lanka' })).toBeOnTheScreen();
  expect(screen.getByText('Colombo')).toBeOnTheScreen();
  expect(screen.getByText('Tamil, Sinhalese')).toBeOnTheScreen();
  expect(screen.getByText('Sri Lankan rupee (LKR)')).toBeOnTheScreen();
  expect(screen.getByText(`${new Intl.NumberFormat().format(65610)} km²`)).toBeOnTheScreen();
  expect(screen.getByText(new Intl.NumberFormat().format(21919000))).toBeOnTheScreen();
  expect(screen.queryByText('Time zones')).toBeNull();
  const requests = jest.mocked(fetch).mock.calls
    .map(([input]) => input instanceof Request ? new URL(input.url).pathname : null)
    .filter(Boolean);
  expect(requests).toEqual(['/countries', '/alpha/LK']);
});

test('combines accent-insensitive search with region filters and can clear both', async () => {
  const user = userEvent.setup();
  await render(<App />);
  await user.press(screen.getByRole('button', { name: 'Preview main tabs' }));
  const search = await screen.findByLabelText('Search countries');
  await fireEvent.changeText(search, 'COTE');
  expect(screen.getByText('1 country')).toBeOnTheScreen();
  expect(screen.getByText('Côte d’Ivoire')).toBeOnTheScreen();
  expect(screen.queryByText('Sri Lanka')).toBeNull();

  await user.press(screen.getByRole('button', { name: 'Asia' }));
  expect(screen.getByText('No matching countries')).toBeOnTheScreen();
  expect(screen.getByText('0 countries')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Clear filters' }));
  expect(screen.getByText('Sri Lanka')).toBeOnTheScreen();
  expect(screen.getByText('Côte d’Ivoire')).toBeOnTheScreen();
  expect(screen.getByText('2 countries')).toBeOnTheScreen();
  expect(jest.mocked(fetch)).toHaveBeenCalledTimes(1);
});

test('moves through list loading, error, retry, empty and refresh states', async () => {
  const { promise, resolve } = Promise.withResolvers<Response>();
  jest.mocked(fetch)
    .mockReturnValueOnce(promise)
    .mockResolvedValueOnce(json([]))
    .mockResolvedValueOnce(json(countryList))
    .mockResolvedValueOnce(new Response(null, { status: 429 }));
  const user = userEvent.setup();
  await render(<App />);
  await user.press(screen.getByRole('button', { name: 'Preview main tabs' }));
  expect(screen.getByText('Loading countries…')).toBeOnTheScreen();

  await act(async () => { resolve(new Response(null, { status: 429 })); });
  expect(await screen.findByText('Too many requests. Wait a moment and try again.')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('No countries available')).toBeOnTheScreen();
  await fireEvent(screen.getByTestId('country-list'), 'refresh');
  expect(await screen.findByText('Sri Lanka')).toBeOnTheScreen();
  await fireEvent(screen.getByTestId('country-list'), 'refresh');
  expect(await screen.findByText('Could not refresh countries')).toBeOnTheScreen();
  expect(screen.getByText('Sri Lanka')).toBeOnTheScreen();
});

test('shows a missing detail response and can retry the same country', async () => {
  jest.mocked(fetch)
    .mockResolvedValueOnce(json(countryList))
    .mockResolvedValueOnce(new Response(null, { status: 404 }));
  const user = userEvent.setup();
  await render(<App />);
  await user.press(screen.getByRole('button', { name: 'Preview main tabs' }));
  await user.press(await screen.findByRole('button', { name: /^Sri Lanka,/ }));
  expect(await screen.findByText('This country could not be found.')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByRole('header', { name: 'Sri Lanka' })).toBeOnTheScreen();
});

test('shows the cached list summary when the detail request fails offline and recovers on retry', async () => {
  jest.mocked(fetch)
    .mockResolvedValueOnce(json(countryList))
    .mockRejectedValueOnce(new TypeError('Offline'))
    .mockRejectedValueOnce(new TypeError('Still offline'));
  const user = userEvent.setup();
  await render(<App />);
  await user.press(screen.getByRole('button', { name: 'Preview main tabs' }));
  await user.press(await screen.findByRole('button', { name: /^Sri Lanka,/ }));

  expect(await screen.findByText('Could not reach the country service. Check your connection and try again.')).toBeOnTheScreen();
  expect(screen.getByText('Country list snapshot')).toBeOnTheScreen();
  expect(screen.getByText(sriLanka.capital)).toBeOnTheScreen();
  expect(fetch).toHaveBeenCalledTimes(3);

  await user.press(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('Colombo')).toBeOnTheScreen();
  expect(screen.queryByText('Country list snapshot')).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(4);
});

test('preserves the active account if secure sign-out fails and clears it after retry', async () => {
  await writeFavourites(1, [savedEntry]);
  jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(JSON.stringify(tokens));
  jest.mocked(fetch).mockResolvedValueOnce(json(profile));
  jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error('Secure store locked'));
  const user = userEvent.setup();
  await render(<App />);

  await user.press(await screen.findByLabelText('Profile'));
  await user.press(await screen.findByRole('button', { name: 'Sign out' }));
  expect(await screen.findByText('Could not remove the saved session. Try signing out again.')).toBeOnTheScreen();
  expect(store.getState().auth.status).toBe('signed-in');
  await user.press(screen.getByRole('button', { name: 'Sign out' }));
  expect(await screen.findByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
  expect(store.getState().favourites.status).toBe('idle');
  expect(await readFavourites(1)).toEqual([savedEntry]);
});

test('shows an invalid detail route without sending a request', async () => {
  await render(
    <SafeAreaProvider>
      <Provider store={store}>
        <CountryDetailsScreen route={{
          key: 'invalid-country', name: 'CountryDetails', params: { countryCode: 'LKA' },
        }} />
      </Provider>
    </SafeAreaProvider>,
  );

  expect(screen.getByText('This country code is invalid.')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  expect(jest.mocked(fetch)).not.toHaveBeenCalled();
});

test('saves from Home without opening Details and can remove the same favourite in Details', async () => {
  jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(JSON.stringify(tokens));
  jest.mocked(fetch).mockResolvedValueOnce(json(profile));
  const { promise, resolve } = Promise.withResolvers<string | null>();
  jest.mocked(AsyncStorage.getItem).mockImplementation((key, callback) =>
    key === 'terratrail:favourites:v1:1' ? promise : getStorageItem(key, callback),
  );
  const user = userEvent.setup();
  await render(<App />);

  const save = await screen.findByRole('button', { name: 'Save Sri Lanka to favourites' });
  expect(save).toBeDisabled();
  expect(screen.getByText('Loading saved favourites…')).toBeOnTheScreen();
  await act(async () => { resolve(null); });
  jest.mocked(AsyncStorage.getItem).mockImplementation(getStorageItem);
  await user.press(screen.getByRole('button', { name: 'Save Sri Lanka to favourites' }));
  const removeFromHome = await screen.findByRole('button', { name: 'Remove Sri Lanka from favourites' });
  expect(removeFromHome).toHaveProp('accessibilityState', expect.objectContaining({ selected: true }));
  expect(screen.getByLabelText('Search countries')).toBeOnTheScreen();
  expect(jest.mocked(fetch).mock.calls.some(([input]) =>
    input instanceof Request && new URL(input.url).pathname === '/alpha/LK',
  )).toBe(false);

  await user.press(screen.getByRole('button', { name: /^Sri Lanka,/ }));
  expect(await screen.findByRole('header', { name: 'Sri Lanka' })).toBeOnTheScreen();
  const removeFromDetails = screen.getByRole('button', { name: 'Remove Sri Lanka from favourites' });
  expect(removeFromDetails).toBeEnabled();
  await user.press(removeFromDetails);
  expect(await screen.findByRole('button', { name: 'Save Sri Lanka to favourites' })).toBeEnabled();
  expect(AsyncStorage.setItem).toHaveBeenLastCalledWith(
    'terratrail:favourites:v1:1',
    JSON.stringify({ version: 1, entries: [] }),
  );
});

test('keeps the signed-out navigator locked without explicit development preview', async () => {
  jest.mocked(developmentPreviewEnabled).mockReturnValue(false);
  store.dispatch(openPreview());
  await render(<App />);

  expect(await screen.findByRole('header', { name: 'Welcome back to TerraTrail' })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Preview main tabs' })).toBeNull();
  expect(screen.queryByLabelText('Home')).toBeNull();
});

test('switches to Favourites and exits the preview from Profile', async () => {
  const user = userEvent.setup();
  await render(<App />);

  await user.press(screen.getByRole('button', { name: 'Preview main tabs' }));
  await user.press(await screen.findByLabelText('Favourites'));
  expect(await screen.findByRole('header', { name: 'Saved countries' })).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Explore countries' }));
  expect(await screen.findByText('Sri Lanka')).toBeOnTheScreen();
  await user.press(screen.getByLabelText('Profile'));
  await user.press(await screen.findByRole('button', { name: 'Exit navigation preview' }));
  expect(await screen.findByRole('header', { name: 'Welcome back to TerraTrail' })).toBeOnTheScreen();
  expect(screen.queryByLabelText('Profile')).toBeNull();
});

test('opens a saved country snapshot and allows editing its note when detail loading fails', async () => {
  const dismissKeyboard = jest.spyOn(Keyboard, 'dismiss');
  const original = 'My original note';
  await writeFavourites(1, [{ ...savedEntry, note: original }]);
  jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(JSON.stringify(tokens));
  const fetchNormally = jest.mocked(fetch).getMockImplementation()!;
  jest.mocked(fetch).mockImplementation((input, options) => {
    if (input === 'https://dummyjson.com/auth/me') return Promise.resolve(json(profile));
    if (input instanceof Request && new URL(input.url).pathname === '/alpha/LK') {
      return Promise.resolve(new Response(null, { status: 404 }));
    }
    return fetchNormally(input, options);
  });
  const user = userEvent.setup();
  const { unmount } = await render(<App />);

  await user.press(await screen.findByLabelText('Favourites'));
  expect(await screen.findByText('1 saved')).toBeOnTheScreen();
  expect(screen.getByText('Note saved')).toBeOnTheScreen();
  expect(screen.getByText(original)).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Open journal for Sri Lanka' }));
  expect(await screen.findByRole('header', { name: 'My travel journal' })).toBeOnTheScreen();
  expect(screen.getByRole('header', {name:'Sri Lanka'})).toBeOnTheScreen();
  expect(screen.getByText(original)).toBeOnTheScreen();

  await user.press(screen.getByRole('button', { name: 'Edit note' }));
  expect(screen.getByLabelText('Your travel note')).toHaveDisplayValue(original);
  expect(screen.getByLabelText('Your travel note')).toHaveProp('maxLength', 300);
  expect(screen.getByLabelText('Your travel note')).toHaveProp('multiline', true);
  await user.press(screen.getByRole('button', { name: 'Clear note' }));
  expect(screen.getByText('0 / 300 characters')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.getByText(original)).toBeOnTheScreen();

  await user.press(screen.getByRole('button', { name: 'Edit note' }));
  await fireEvent.changeText(screen.getByLabelText('Your travel note'), '  New draft\nSecond line  ');
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Storage unavailable'));
  await user.press(screen.getByRole('button', { name: 'Save note' }));
  expect(await screen.findByText('Could not save your note. Your draft is still here. Try again.')).toBeOnTheScreen();
  expect(screen.getByLabelText('Your travel note')).toHaveDisplayValue('  New draft\nSecond line  ');
  expect((await readFavourites(1))[0]?.note).toBe(original);

  dismissKeyboard.mockClear();
  await user.press(screen.getByRole('button', { name: 'Save note' }));
  expect(await screen.findByText('New draft\nSecond line')).toBeOnTheScreen();
  expect(dismissKeyboard).toHaveBeenCalled();
  expect((await readFavourites(1))[0]?.note).toBe('New draft\nSecond line');

  await unmount();
  store.dispatch(sessionCleared());
  store.dispatch(countriesApi.util.resetApiState());
  jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(JSON.stringify(tokens));
  await render(<App />);
  await user.press(await screen.findByLabelText('Favourites'));
  await user.press(await screen.findByRole('button', { name: /^Sri Lanka,/ }));
  expect(await screen.findByText('New draft\nSecond line')).toBeOnTheScreen();

  await user.press(screen.getByRole('button', { name: 'Edit note' }));
  await user.press(screen.getByRole('button', { name: 'Clear note' }));
  await user.press(screen.getByRole('button', { name: 'Save note' }));
  expect(await screen.findByRole('button', { name: 'Add note' })).toBeOnTheScreen();
  expect(await readFavourites(1)).toEqual([expect.objectContaining({ country: savedEntry.country })]);
  expect((await readFavourites(1))[0]).not.toHaveProperty('note');
});

test('confirms journal removal and restores the card and note when an attempted removal fails', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await writeFavourites(1, [{ ...savedEntry, note: 'Keep this note' }]);
  jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(JSON.stringify(tokens));
  jest.mocked(fetch).mockResolvedValueOnce(json(profile));
  const user = userEvent.setup();
  await render(<App />);
  await user.press(await screen.findByLabelText('Favourites'));

  const remove = () => user.press(screen.getByRole('button', { name: 'Remove Sri Lanka from favourites' }));
  await screen.findByText('1 saved');
  await remove();
  expect(alert).toHaveBeenCalledWith('Remove Sri Lanka?', expect.stringContaining('saved note'), expect.any(Array));
  await act(async () => { alert.mock.lastCall?.[2]?.find((button) => button.text === 'Cancel')?.onPress?.(); });
  expect(screen.getByText('1 saved')).toBeOnTheScreen();
  expect((await readFavourites(1))[0]?.note).toBe('Keep this note');

  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('Storage unavailable'));
  await remove();
  await act(async () => { alert.mock.lastCall?.[2]?.find((button) => button.text === 'Remove')?.onPress?.(); });
  expect(await screen.findByText('Could not save the favourite change. Try the action again.')).toBeOnTheScreen();
  expect(screen.getByText('1 saved')).toBeOnTheScreen();
  expect((await readFavourites(1))[0]?.note).toBe('Keep this note');

  await remove();
  await act(async () => { alert.mock.lastCall?.[2]?.find((button) => button.text === 'Remove')?.onPress?.(); });
  expect(await screen.findByText('No favourites yet')).toBeOnTheScreen();
  expect(await readFavourites(1)).toEqual([]);
});
