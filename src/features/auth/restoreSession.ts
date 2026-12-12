import { AuthServiceError, getCurrentProfile, refreshSessionTokens, type AuthProfile } from './authService';
import type { SessionTokens } from './schemas';
import {
  clearSessionTokens,
  readStoredSession,
  saveSessionTokens,
  SessionStorageError,
} from './sessionStorage';

type RestoredSession =
  | { status: 'missing' | 'expired' }
  | { status: 'restored'; profile: AuthProfile };

function isRejectedSession(error: unknown) {
  return error instanceof AuthServiceError && error.code === 'invalid-session';
}

async function validateTokens(tokens: SessionTokens) {
  try {
    return await getCurrentProfile(tokens.accessToken);
  } catch (error) {
    if (!isRejectedSession(error)) {
      throw error;
    }
  }

  const renewed = await refreshSessionTokens(tokens.refreshToken);
  await saveSessionTokens(renewed);
  return getCurrentProfile(renewed.accessToken);
}

export async function restoreSavedSession(): Promise<RestoredSession> {
  try {
    const tokens = await readStoredSession();
    if (tokens && 'kind' in tokens) return { status: 'restored', profile: tokens.profile };
    return tokens
      ? { status: 'restored', profile: await validateTokens(tokens) }
      : { status: 'missing' };
  } catch (error) {
    const invalidStorage = error instanceof SessionStorageError && error.code === 'invalid-session';
    if (!invalidStorage && !isRejectedSession(error)) {
      throw error;
    }

    await clearSessionTokens();
    return { status: 'expired' };
  }
}
