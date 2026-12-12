import {
  createApi,
  fetchBaseQuery,
  retry,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import { mapCountryDetail, mapCountryList, normalizeCountryCode } from './countryMapper';
import type { CountryDetail, CountrySummary } from './types';

import { cachedResponse, rememberResponse } from './publicCache';

const errorMessages = {
  'invalid-code': 'This country code is invalid.',
  'not-found': 'This country could not be found.',
  'rate-limited': 'Too many requests. Wait a moment and try again.',
  'invalid-response': 'The country service returned unexpected data.',
  network: 'Could not reach the country service. Check your connection and try again.',
  timeout: 'The country request timed out. Try again.',
  service: 'The country service is unavailable. Try again later.',
} as const;

type CountryApiError = { code: keyof typeof errorMessages; message: string };

function countryError(code: CountryApiError['code']): CountryApiError {
  return { code, message: errorMessages[code] };
}

export function getCountryErrorMessage(error?: { code?: string }): string {
  const code = error?.code;
  return code && Object.hasOwn(errorMessages, code)
    ? errorMessages[code as CountryApiError['code']]
    : errorMessages.service;
}

function httpStatus(error: FetchBaseQueryError): number | undefined {
  if (typeof error.status === 'number') {
    return error.status;
  }
  return error.status === 'PARSING_ERROR' ? error.originalStatus : undefined;
}

function mapRequestError(error: FetchBaseQueryError): CountryApiError {
  switch (httpStatus(error)) {
    case 404: return countryError('not-found');
    case 429: return countryError('rate-limited');
  }
  switch (error.status) {
    case 'FETCH_ERROR': return countryError('network');
    case 'TIMEOUT_ERROR': return countryError('timeout');
    case 'PARSING_ERROR':
      return error.originalStatus < 400 ? countryError('invalid-response') : countryError('service');
    default: return countryError('service');
  }
}

const request = fetchBaseQuery({
  baseUrl: 'https://countries.dev',
  credentials: 'omit',
  redirect: 'error',
  timeout: 8_000,
  headers: { Accept: 'application/json' },
  async fetchFn(input, init) {
    try {
      return await fetch(input, init);
    } catch (error) {
      // Native fetch can report a cancellation without preserving the timeout name.
      const signal = init?.signal ?? (input instanceof Request ? input.signal : undefined);
      if (signal?.aborted && signal.reason?.name === 'TimeoutError') {
        throw signal.reason;
      }
      throw error;
    }
  },
});

function isRetryable(error: FetchBaseQueryError): boolean {
  const status = httpStatus(error);
  return error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR' ||
    (status !== undefined && status >= 500 && status < 600);
}

const fetchCountries = retry<typeof request>(async (args, api, options) => {
  const result = await request(args, api, options);
  if (result.error && !isRetryable(result.error)) {
    retry.fail(result.error);
  }
  return result;
}, { maxRetries: 1 });

const baseQuery: BaseQueryFn<FetchArgs, unknown, CountryApiError> = async (args, api, options) => {
  const result = await fetchCountries(args, api, options);
  return result.error ? { error: mapRequestError(result.error) } : { data: result.data };
};

export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery,
  tagTypes: ['Countries'],
  endpoints: (build) => ({
    getCountries: build.query<CountrySummary[], void>({
      providesTags: ['Countries'],
      async queryFn(_arg, _api, _options, query) {
        const result = await query({
          url: '/countries',
          params: { fields: 'name,alpha2Code,capital,region,flag,flags' },
        });
        if (result.error) {
          if (result.error.code === 'network' || result.error.code === 'timeout' || result.error.code === 'service') {
            const cached = mapCountryList(await cachedResponse('/countries'));
            if (cached) return {data: cached};
          }
          return { error: result.error };
        }
        const countries = mapCountryList(result.data);
        if (countries) rememberResponse('/countries', result.data);
        return countries === null
          ? { error: countryError('invalid-response') }
          : { data: countries };
      },
    }),
    getCountryByCode: build.query<CountryDetail, string>({
      serializeQueryArgs: ({ queryArgs }) => ({ code: normalizeCountryCode(queryArgs) }),
      providesTags: ['Countries'],
      async queryFn(countryCode, _api, _options, query) {
        const code = normalizeCountryCode(countryCode);
        if (!code) {
          return { error: countryError('invalid-code') };
        }
        const result = await query({ url: `/alpha/${code}` });
        if (result.error) {
          if (result.error.code === 'network' || result.error.code === 'timeout' || result.error.code === 'service') {
            const cached = mapCountryDetail(await cachedResponse('/alpha/' + code));
            if (cached?.code === code) return {data: cached};
          }
          return { error: result.error };
        }
        const country = mapCountryDetail(result.data);
        if (country?.code === code) rememberResponse('/alpha/' + code, result.data);
        return country?.code === code
          ? { data: country }
          : { error: countryError('invalid-response') };
      },
    }),
  }),
});

export const { useGetCountriesQuery, useGetCountryByCodeQuery } = countriesApi;
