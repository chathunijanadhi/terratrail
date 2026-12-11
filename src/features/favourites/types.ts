import type { CountrySummary } from '../countries/types';

export type FavouriteEntry = {
  country: CountrySummary;
  addedAt: string;
  updatedAt: string;
};
