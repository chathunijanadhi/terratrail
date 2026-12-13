import Constants from 'expo-constants';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';

type Reference = { account: string; pair: string };

// Public test credentials from https://dummyjson.com/docs/auth.
export const publicDemoAccount = { username: 'emilys', password: 'emilyspass' } as const;

export class ClassroomConfigurationError extends Error {}

function reference(): Reference {
  const value = Constants.expoConfig?.extra?.classroomAccount;
  if (!value || ![value.account, value.pair].every(hash => typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash))) {
    throw new ClassroomConfigurationError('The classroom sign-in pair is missing from the Expo configuration.');
  }
  return value;
}

function fingerprint(parts: string[]) {
  return digestStringAsync(CryptoDigestAlgorithm.SHA256, JSON.stringify(parts));
}

export async function isConfiguredUsername(username: string) {
  return await fingerprint([username.trim().toLowerCase()]) === reference().account;
}

export async function matchesConfiguredAccount(username: string, password: string) {
  const configured = reference();
  return await fingerprint([username.trim().toLowerCase(), password]) === configured.pair;
}

export function classroomRestricted() {
  return Boolean(Constants.expoConfig?.extra?.classroomAccount);
}
