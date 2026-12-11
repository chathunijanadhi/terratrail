import type { CountrySummary } from '../countries/types';

export type FavouriteEntry = {
  country: CountrySummary;
  addedAt: string;
  updatedAt: string;
  note?: string;
  photoFilename?: string;
};

export type FavouriteChange =
  | { operation: 'add' | 'update'; code: string; entry: FavouriteEntry }
  | { operation: 'remove'; code: string };

export function hasJournal(entry: FavouriteEntry): boolean {
  return Boolean(entry.note || entry.photoFilename);
}
