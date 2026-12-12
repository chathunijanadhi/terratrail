import { z } from 'zod';
import { sessionTokensSchema, type SessionTokens } from './schemas';
import { sessionStorageBackend } from './sessionStorageBackend';

const messages = {
  'invalid-tokens': 'The session tokens are incomplete.',
  'invalid-session': 'The saved session is invalid. Sign in again.',
  'read-failed': 'Could not read the saved session.',
  'write-failed': 'Could not save the session securely.',
  'clear-failed': 'Could not remove the saved session.',
} as const;

type StorageFailure = 'read-failed' | 'write-failed' | 'clear-failed';

export class SessionStorageError extends Error {
  readonly code: keyof typeof messages;

  constructor(code: keyof typeof messages) {
    super(messages[code]);
    this.name = 'SessionStorageError';
    this.code = code;
  }
}

// Run storage operations in call order so a clear cannot be overtaken by an earlier save.
let pendingStorage: Promise<void> = Promise.resolve();

function runStorage<T>(code: StorageFailure, operation: () => Promise<T>): Promise<T> {
  const result = pendingStorage.then(async () => {
    try {
      return await operation();
    } catch {
      throw new SessionStorageError(code);
    }
  });
  pendingStorage = result.then(() => undefined, () => undefined);
  return result;
}

export async function saveSessionTokens(tokens: SessionTokens): Promise<void> {
  const result = sessionTokensSchema.safeParse(tokens);
  if (!result.success) {
    throw new SessionStorageError('invalid-tokens');
  }
  await runStorage('write-failed', () =>
    sessionStorageBackend.write(JSON.stringify(result.data)),
  );
}

const temporaryProfile = z.object({
  id: z.number().int().min(2 ** 48), username: z.string().min(1), firstName: z.string().min(1),
  lastName: z.string().min(1), email: z.email(),
});
const temporarySession = z.object({kind: z.literal('registration'), profile: temporaryProfile});
export async function saveRegistration(profile: z.infer<typeof temporaryProfile>) {
  const record = temporarySession.parse({kind: 'registration', profile});
  await runStorage('write-failed', () => sessionStorageBackend.write(JSON.stringify(record)));
}

export async function readStoredSession() {
  const value = await runStorage('read-failed', sessionStorageBackend.read);
  if (value === null) {
    return null;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(value);
  } catch {
    throw new SessionStorageError('invalid-session');
  }
  const temporary = temporarySession.safeParse(payload);
  if (temporary.success) return temporary.data;
  const result = sessionTokensSchema.safeParse(payload);
  if (!result.success) {
    throw new SessionStorageError('invalid-session');
  }
  return result.data;
}

export function clearSessionTokens(): Promise<void> {
  return runStorage('clear-failed', sessionStorageBackend.clear);
}

export async function readSessionTokens(): Promise<SessionTokens | null> {
  const record = await readStoredSession();
  return record && 'accessToken' in record ? record : null;
}
