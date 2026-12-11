export type CountrySummary = {
  code: string;
  name: string;
  capital: string | null;
  region: string | null;
  flagUrl: string | null;
};

export type CountryCurrency = {
  code: string;
  name: string | null;
  symbol: string | null;
};

export type CountryDetail = CountrySummary & {
  subregion: string | null;
  population: number | null;
  area: number | null;
  currencies: CountryCurrency[];
  languages: string[];
  timezones: string[];
};
