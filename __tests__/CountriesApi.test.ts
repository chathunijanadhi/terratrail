import AsyncStorage from '@react-native-async-storage/async-storage';
import { cachedResponse } from '../src/features/countries/publicCache';
import { store } from '../src/app/store';
import { countriesApi } from '../src/features/countries/countriesApi';

const sriLanka = {
  alpha2Code: 'LK',
  name: 'Sri Lanka',
  capital: 'Sri Jayawardenepura Kotte',
  region: 'Asia',
  flags: { png: 'https://flagcdn.com/w320/lk.png' },
  population: 21919000,
};
const { getCountries, getCountryByCode } = countriesApi.endpoints;

function json(body: unknown) {
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
}

beforeEach(async () => {
  await cachedResponse('/countries');
  await AsyncStorage.removeItem('terratrail.public.countries.v1');
  jest.useFakeTimers();
});

afterEach(() => {
  store.dispatch(countriesApi.util.resetApiState());
  jest.clearAllTimers();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('fetches the projected public country list and caches the mapped result', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(json([sriLanka]));
  const first = store.dispatch(getCountries.initiate(undefined, { subscribe: false }));

  await expect(first.unwrap()).resolves.toEqual([{
    code: 'LK',
    name: sriLanka.name,
    capital: sriLanka.capital,
    region: sriLanka.region,
    flagUrl: sriLanka.flags.png,
  }]);
  await store.dispatch(getCountries.initiate(undefined, { subscribe: false })).unwrap();

  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [request] = fetchMock.mock.calls[0] as [Request];
  const url = new URL(request.url);
  expect(url.origin + url.pathname).toBe('https://countries.dev/countries');
  expect(url.searchParams.get('fields')).toBe('name,alpha2Code,capital,region,flag,flags');
  expect(request.credentials).toBe('omit');
  expect(request.headers.has('Authorization')).toBe(false);
});

test('fetches detail independently and shares the cache across normalized codes', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(json([sriLanka]))
    .mockResolvedValueOnce(json(sriLanka));

  await store.dispatch(getCountries.initiate(undefined, { subscribe: false })).unwrap();
  const detail = store.dispatch(getCountryByCode.initiate(' lk ', { subscribe: false }));
  await expect(detail.unwrap()).resolves.toMatchObject({ code: 'LK', population: sriLanka.population });
  await expect(store.dispatch(getCountryByCode.initiate('LK', { subscribe: false })).unwrap())
    .resolves.toMatchObject({ code: 'LK' });

  expect(fetchMock).toHaveBeenCalledTimes(2);
  const [request] = fetchMock.mock.calls[1] as [Request];
  expect(request.url).toBe('https://countries.dev/alpha/LK');
});

test('rejects invalid country codes without sending a request', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch');
  const detail = store.dispatch(getCountryByCode.initiate('LK/US', { subscribe: false }));

  await expect(detail.unwrap()).rejects.toMatchObject({ code: 'invalid-code' });
  expect(fetchMock).not.toHaveBeenCalled();
});

test('rejects detail responses for a different country', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce(json({ ...sriLanka, alpha2Code: 'US' }));
  const detail = store.dispatch(getCountryByCode.initiate('LK', { subscribe: false }));

  await expect(detail.unwrap()).rejects.toMatchObject({ code: 'invalid-response' });
});

test.each([
  [404, 'not-found'],
  [429, 'rate-limited'],
])('maps HTTP %i without retrying it', async (status, code) => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response('Upstream HTTP error', { status }),
  );
  const detail = store.dispatch(getCountryByCode.initiate('LK', { subscribe: false }));

  await expect(detail.unwrap()).rejects.toMatchObject({ code });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('retries one transient failure and returns the successful response', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch')
    .mockRejectedValueOnce(new TypeError('Offline'))
    .mockResolvedValueOnce(json([]));
  const list = store.dispatch(getCountries.initiate(undefined, { subscribe: false }));

  const result = expect(list.unwrap()).resolves.toEqual([]);
  await jest.advanceTimersByTimeAsync(1000);
  await result;
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test('stops after one retry when the server stays unavailable', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    new Response('Service unavailable', { status: 503 }),
  );
  const list = store.dispatch(getCountries.initiate(undefined, { subscribe: false }));

  const result = expect(list.unwrap()).rejects.toMatchObject({ code: 'service' });
  await jest.advanceTimersByTimeAsync(1000);
  await result;
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test('reports a timeout when both attempts exceed the request deadline', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation((input) =>
    new Promise((_resolve, reject) => {
      const { signal } = input as Request;
      signal.addEventListener('abort', () => reject(new Error('Request cancelled')), { once: true });
    }),
  );
  const list = store.dispatch(getCountries.initiate(undefined, { subscribe: false }));
  const result = expect(list.unwrap()).rejects.toMatchObject({ code: 'timeout' });

  await jest.advanceTimersByTimeAsync(17_000);
  await result;
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
