import { login, register } from '../src/features/auth/authService';

const credentials = { username: 'traveller', password: ' exact password ' };
const profile = {
  id: 1,
  username: 'traveller',
  firstName: 'Demo',
  lastName: 'Traveller',
  email: 'traveller@example.com',
};
const tokens = { accessToken: 'mock-access-token', refreshToken: 'mock-refresh-token' };
const registration = {
  firstName: profile.firstName,
  lastName: profile.lastName,
  username: profile.username,
  email: profile.email,
  password: credentials.password,
};

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('posts the exact login credentials and keeps validated tokens separate from the profile', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    new Response(JSON.stringify({ ...profile, ...tokens, role: 'admin' })),
  );

  await expect(login(credentials)).resolves.toEqual({ profile, tokens });
  expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/auth/login', expect.objectContaining({
    method: 'POST',
    credentials: 'omit',
    redirect: 'error',
    body: JSON.stringify(credentials),
  }));
});

test('submits only registration fields and returns only the simulated ID', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    new Response(JSON.stringify({ id: 209, ...registration }), { status: 201 }),
  );
  const form = { ...registration, confirmPassword: registration.password };

  await expect(register(form)).resolves.toEqual({ id: 209 });
  expect(fetchMock).toHaveBeenCalledWith('https://dummyjson.com/users/add', expect.objectContaining({
    method: 'POST',
    body: JSON.stringify(registration),
  }));
});

test.each([
  [400, 'invalid-credentials'],
  [429, 'rate-limited'],
  [503, 'service'],
])('maps login HTTP %i to %s without exposing the response body', async (status, code) => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
    new Response('untrusted diagnostic', { status }),
  );

  await expect(login(credentials)).rejects.toMatchObject({ name: 'AuthServiceError', code });
});

test('distinguishes rejected registration details from invalid login credentials', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 400 }));

  await expect(register(registration)).rejects.toMatchObject({ code: 'registration-rejected' });
});

test.each([
  ['missing refresh token', JSON.stringify({ ...profile, accessToken: tokens.accessToken })],
  ['invalid JSON', '<html>unexpected response</html>'],
])('rejects a successful HTTP response with %s', async (_scenario, body) => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(body));

  await expect(login(credentials)).rejects.toMatchObject({ code: 'invalid-response' });
});

test('reports a transport failure as a network error', async () => {
  jest.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Connection closed'));

  await expect(login(credentials)).rejects.toMatchObject({ code: 'network' });
});

test('aborts a timed-out request without retrying the POST', async () => {
  jest.useFakeTimers();
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementationOnce(
    (_url, init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new Error('Aborted')), { once: true });
    }),
  );
  const result = expect(register(registration)).rejects.toMatchObject({ code: 'timeout' });

  await jest.runOnlyPendingTimersAsync();
  await result;
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
