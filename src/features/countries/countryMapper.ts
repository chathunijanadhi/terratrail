import type { CountryCurrency, CountryDetail, CountrySummary } from './types';

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

export function normalizeCountryCode(value: unknown): string | null {
  const code = text(value);
  return code && /^[A-Za-z]{2}$/.test(code) ? code.toUpperCase() : null;
}

function httpsUrl(value: unknown): string | null {
  const candidate = text(value);
  if (!candidate?.startsWith('https://')) {
    return null;
  }
  try {
    const url = new URL(candidate);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}

function positiveNumber(value: unknown): number | null {
  let number = value;
  if (typeof value === 'string') {
    const candidate = value.trim();
    if (!/^\d+(\.\d+)?$/.test(candidate)) {
      return null;
    }
    number = Number(candidate);
  }
  return typeof number === 'number' && Number.isFinite(number) && number > 0 ? number : null;
}

function textList(value: unknown, getLabel: (item: unknown) => string | null): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const labels = value.map(getLabel).filter((label) => label !== null);
  return [...new Set(labels)];
}

function mapCurrencies(value: unknown): CountryCurrency[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const currencies = new Map<string, CountryCurrency>();
  for (const item of value) {
    const entry = record(item);
    const code = text(entry?.code)?.toUpperCase();
    if (entry && code && /^[A-Z]{3}$/.test(code) && !currencies.has(code)) {
      currencies.set(code, { code, name: text(entry.name), symbol: text(entry.symbol) });
    }
  }
  return [...currencies.values()];
}

export function mapCountrySummary(value: unknown): CountrySummary | null {
  const entry = record(value);
  const code = normalizeCountryCode(entry?.alpha2Code);
  const name = text(entry?.name);
  if (!entry || !code || !name) {
    return null;
  }
  const flags = record(entry.flags);
  return {
    code,
    name,
    capital: text(entry.capital),
    region: text(entry.region),
    flagUrl: httpsUrl(flags?.png) ?? httpsUrl(flags?.svg) ?? httpsUrl(entry.flag),
  };
}

export function mapCountryList(value: unknown): CountrySummary[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const countries = new Map<string, CountrySummary>();
  for (const item of value) {
    const country = mapCountrySummary(item);
    if (country && !countries.has(country.code)) {
      countries.set(country.code, country);
    }
  }
  return value.length > 0 && countries.size === 0 ? null : [...countries.values()];
}

export function mapCountryDetail(value: unknown): CountryDetail | null {
  const summary = mapCountrySummary(value);
  const entry = record(value);
  if (!summary || !entry) {
    return null;
  }
  const population = positiveNumber(entry.population);
  return {
    ...summary,
    subregion: text(entry.subregion),
    population: Number.isSafeInteger(population) ? population : null,
    area: positiveNumber(entry.area),
    currencies: mapCurrencies(entry.currencies),
    languages: textList(entry.languages, (item) => text(record(item)?.name)),
    timezones: textList(entry.timezones, text),
  };
}
