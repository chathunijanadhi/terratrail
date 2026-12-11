import { z } from 'zod';

import type { LoginValues, RegisterValues } from './schemas';

const baseUrl = 'https://dummyjson.com';
const timeoutMs = 10_000;

const messages = {
  'invalid-credentials': 'The username or password is incorrect.',
  'registration-rejected': 'DummyJSON rejected the registration details.',
  'rate-limited': 'Too many attempts. Wait a moment and try again.',
  service: 'The authentication service is unavailable. Try again later.',
  network: 'Could not reach the authentication service. Check your connection and try again.',
  timeout: 'The request timed out. Try again.',
  'invalid-response': 'The authentication service returned an unexpected response.',
} as const;

export class AuthServiceError extends Error {
  readonly code: keyof typeof messages;

  constructor(code: keyof typeof messages) {
    super(messages[code]);
    this.name = 'AuthServiceError';
    this.code = code;
  }
}

const userId = z.number().int().positive();
const nonBlank = z.string().refine((value) => value.trim().length > 0);
const profileSchema = z.object({
  id: userId,
  username: nonBlank,
  firstName: nonBlank,
  lastName: nonBlank,
  email: z.email(),
});
const loginResponseSchema = profileSchema.extend({
  accessToken: nonBlank,
  refreshToken: nonBlank,
});
const registrationResponseSchema = z.object({ id: userId });

export type AuthProfile = z.infer<typeof profileSchema>;
type RegistrationRequest = Omit<RegisterValues, 'confirmPassword'>;
type AuthEndpoint = '/auth/login' | '/users/add';

function responseError(endpoint: AuthEndpoint, status: number) {
  if (status === 429) {
    return new AuthServiceError('rate-limited');
  }
  if (endpoint === '/auth/login' && [400, 401, 403].includes(status)) {
    return new AuthServiceError('invalid-credentials');
  }
  if (endpoint === '/users/add' && [400, 409, 422].includes(status)) {
    return new AuthServiceError('registration-rejected');
  }
  return new AuthServiceError('service');
}

async function post<T>(
  endpoint: AuthEndpoint,
  body: LoginValues | RegistrationRequest,
  schema: z.ZodType<T>,
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(baseUrl + endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      credentials: 'omit',
      redirect: 'error',
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw responseError(endpoint, response.status);
    }

    const responseText = await response.text();
    let payload: unknown;
    try {
      payload = JSON.parse(responseText);
    } catch {
      throw new AuthServiceError('invalid-response');
    }

    const result = schema.safeParse(payload);
    if (!result.success) {
      throw new AuthServiceError('invalid-response');
    }
    return result.data;
  } catch (error) {
    if (error instanceof AuthServiceError) {
      throw error;
    }
    if (controller.signal.aborted) {
      throw new AuthServiceError('timeout');
    }
    throw new AuthServiceError('network');
  } finally {
    clearTimeout(timeout);
  }
}

export async function login({ username, password }: LoginValues) {
  const { accessToken, refreshToken, ...profile } = await post(
    '/auth/login',
    { username, password },
    loginResponseSchema,
  );
  return { profile, tokens: { accessToken, refreshToken } };
}

export function register({ firstName, lastName, username, email, password }: RegistrationRequest) {
  return post(
    '/users/add',
    { firstName, lastName, username, email, password },
    registrationResponseSchema,
  );
}
