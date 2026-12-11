import * as SecureStore from 'expo-secure-store';

import { sessionTokensSchema, type SessionTokens } from './schemas';

const sessionKey = 'terratrail.auth.tokens.v1';
const storageOptions: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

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

// Run native operations in call order so a clear cannot be overtaken by an earlier save.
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
    SecureStore.setItemAsync(sessionKey, JSON.stringify(result.data), storageOptions),
  );
}

export async function readSessionTokens(): Promise<SessionTokens | null> {
  const value = await runStorage('read-failed', () =>
    SecureStore.getItemAsync(sessionKey, storageOptions),
  );
  if (value === null) {
    return null;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(value);
  } catch {
    throw new SessionStorageError('invalid-session');
  }
  const result = sessionTokensSchema.safeParse(payload);
  if (!result.success) {
    throw new SessionStorageError('invalid-session');
  }
  return result.data;
}

export function clearSessionTokens(): Promise<void> {
  return runStorage('clear-failed', () =>
    SecureStore.deleteItemAsync(sessionKey, storageOptions),
  );
}
