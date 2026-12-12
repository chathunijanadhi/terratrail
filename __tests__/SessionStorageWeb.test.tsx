import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import App from '../App';
import { store } from '../src/app/store';
import { sessionCleared } from '../src/features/auth/authSlice';
import { restoreSavedSession } from '../src/features/auth/restoreSession';
import { clearSessionTokens, readSessionTokens, saveSessionTokens } from '../src/features/auth/sessionStorage';
import { countriesApi } from '../src/features/countries/countriesApi';

jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

jest.mock('../src/features/auth/sessionStorageBackend', () =>
  jest.requireActual('../src/features/auth/sessionStorageBackend.web'),
);

jest.mock('expo-secure-store', () => {
  throw new Error('Browser authentication imported native SecureStore.');
});

const tokens = { accessToken: 'web-access-token', refreshToken: 'web-refresh-token' };

beforeEach(async () => {
  await clearSessionTokens();
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('starts without a saved session so the login screen can open', async () => {
  await expect(restoreSavedSession()).resolves.toEqual({ status: 'missing' });
});

test('reads a validated token pair from memory during the current page session', async () => {
  const supplied = { ...tokens, password: 'extra-field' };
  await saveSessionTokens(supplied);
  supplied.accessToken = 'changed-after-save';
  await expect(readSessionTokens()).resolves.toEqual(tokens);

  await expect(saveSessionTokens({ ...tokens, refreshToken: ' ' })).rejects.toMatchObject({
    code: 'invalid-tokens',
  });
  await expect(readSessionTokens()).resolves.toEqual(tokens);
});

test('sign-out clears the tokens even if a save was queued first', async () => {
  await Promise.all([saveSessionTokens(tokens), clearSessionTokens()]);
  await expect(restoreSavedSession()).resolves.toEqual({ status: 'missing' });
});

test('a new browser module instance starts empty after reload', async () => {
  await saveSessionTokens(tokens);

  let readAfterReload: Promise<string | null> | undefined;
  jest.isolateModules(() => {
    const { sessionStorageBackend } = jest.requireActual<typeof import('../src/features/auth/sessionStorageBackend.web')>(
      '../src/features/auth/sessionStorageBackend.web',
    );
    readAfterReload = sessionStorageBackend.read();
  });

  await expect(readAfterReload).resolves.toBeNull();
  await expect(readSessionTokens()).resolves.toEqual(tokens);
});

test('opens Login, authenticates through DummyJSON, navigates and signs out using the browser backend', async () => {
  const profile = {
    id: 1, username: 'emilys', firstName: 'Emily', lastName: 'Johnson',
    email: 'emily@example.com',
  };
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    if (input === 'https://dummyjson.com/auth/login') {
      return Response.json({ ...profile, ...tokens });
    }
    if (input instanceof Request && input.url.startsWith('https://countries.dev/countries')) {
      return Response.json([{ alpha2Code: 'LK', name: 'Sri Lanka' }]);
    }
    throw new Error('Unexpected browser flow request');
  });
  const user = userEvent.setup();
  const { unmount } = await render(<App />);

  try {
    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText('Username'), profile.username);
    await fireEvent.changeText(screen.getByLabelText('Password'), 'fixture-password');
    await user.press(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Sri Lanka')).toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/auth/login', expect.objectContaining({ method: 'POST' }));
    await expect(readSessionTokens()).resolves.toEqual(tokens);

    await user.press(screen.getByLabelText('Profile'));
    await user.press(await screen.findByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
    await expect(readSessionTokens()).resolves.toBeNull();
  } finally {
    await unmount();
    store.dispatch(sessionCleared());
    store.dispatch(countriesApi.util.resetApiState());
  }
});
