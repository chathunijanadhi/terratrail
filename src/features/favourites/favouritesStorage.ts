import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

import { noteSchema } from '../journal/noteValidation';
import type { FavouriteEntry } from './types';

const version = 1;
const flagUrl = z.url({ protocol: /^https$/ }).pipe(z.string().refine((value) => {
  const url = new URL(value);
  return !url.username && !url.password;
}));
const storageSchema = z.object({
  version: z.literal(version),
  entries: z.array(z.object({
    country: z.object({
      code: z.string().regex(/^[A-Z]{2}$/),
      name: z.string().trim().min(1),
      capital: z.string().trim().min(1).nullable(),
      region: z.string().trim().min(1).nullable(),
      flagUrl: flagUrl.nullable(),
    }),
    addedAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    note: noteSchema.optional(),
    photoFilename: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]*\.[A-Za-z0-9]+$/).optional(),
  })),
});

const pendingByKey = new Map<string, Promise<void>>();

function storageKey(userId: number) {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Invalid favourites owner.');
  }
  return `terratrail:favourites:v${version}:${userId}`;
}

// Reads wait for earlier writes to the same account, including across sign-out and sign-in.
function enqueue<T>(key: string, operation: () => Promise<T>): Promise<T> {
  const result = (pendingByKey.get(key) ?? Promise.resolve()).then(operation);
  const settled = result.then(() => undefined, () => undefined);
  pendingByKey.set(key, settled);
  void settled.then(() => {
    if (pendingByKey.get(key) === settled) {
      pendingByKey.delete(key);
    }
  });
  return result;
}

export async function readFavourites(userId: number): Promise<FavouriteEntry[]> {
  const key = storageKey(userId);
  return enqueue(key, async () => {
    const value = await AsyncStorage.getItem(key);
    if (value === null) {
      return [];
    }
    return storageSchema.parse(JSON.parse(value)).entries;
  });
}

export async function writeFavourites(userId: number, entries: FavouriteEntry[]): Promise<void> {
  const key = storageKey(userId);
  const payload = storageSchema.parse({ version, entries });
  await enqueue(key, () => AsyncStorage.setItem(key, JSON.stringify(payload)));
}
