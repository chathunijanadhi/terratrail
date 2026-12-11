import {
  mapCountryDetail,
  mapCountryList,
  mapCountrySummary,
  normalizeCountryCode,
} from '../src/features/countries/countryMapper';

const sriLanka = {
  alpha2Code: ' lk ',
  name: ' Sri Lanka ',
  capital: 'Sri Jayawardenepura Kotte',
  region: 'Asia',
  flag: '🇱🇰',
  flags: { png: 'https://flagcdn.com/w320/lk.png', svg: 'https://flagcdn.com/lk.svg' },
};

test('normalizes identity and uses the HTTPS PNG flag from the live provider shape', () => {
  expect(mapCountrySummary(sriLanka)).toEqual({
    code: 'LK',
    name: 'Sri Lanka',
    capital: sriLanka.capital,
    region: sriLanka.region,
    flagUrl: sriLanka.flags.png,
  });
  expect(normalizeCountryCode('LKA')).toBeNull();
  expect(mapCountrySummary({ alpha2Code: 'LK', name: ' ' })).toBeNull();
});

test('keeps missing or unsafe optional fields out of the detail model', () => {
  expect(mapCountryDetail({
    alpha2Code: 'aq',
    name: 'Antarctica',
    capital: '',
    flags: { png: 'http://example.com/flag.png', svg: 'https://user@example.com/flag.svg' },
    population: 0,
    area: 'invalid',
    currencies: null,
  })).toEqual({
    code: 'AQ', name: 'Antarctica', capital: null, region: null, flagUrl: null,
    subregion: null, population: null, area: null, currencies: [], languages: [], timezones: [],
  });
});

test('maps detail facts and removes duplicate currencies, languages, and timezones', () => {
  expect(mapCountryDetail({
    ...sriLanka,
    subregion: ' Southern Asia ',
    population: '21919000',
    area: 65610,
    currencies: [{ code: 'lkr', name: 'Sri Lankan rupee', symbol: 'Rs' }, { code: 'LKR' }, {}],
    languages: [{ name: 'Tamil' }, { name: ' Tamil ' }, null, { name: 'Sinhalese' }],
    timezones: ['UTC+05:30', ' UTC+05:30 '],
  })).toMatchObject({
    subregion: 'Southern Asia',
    population: 21919000,
    area: 65610,
    currencies: [{ code: 'LKR', name: 'Sri Lankan rupee', symbol: 'Rs' }],
    languages: ['Tamil', 'Sinhalese'],
    timezones: ['UTC+05:30'],
  });
});

test('deduplicates country lists by normalized code and distinguishes empty from malformed', () => {
  expect(mapCountryList([sriLanka, null, { ...sriLanka, alpha2Code: 'LK', name: 'Duplicate' }]))
    .toEqual([mapCountrySummary(sriLanka)]);
  expect(mapCountryList([])).toEqual([]);
  expect(mapCountryList([null])).toBeNull();
  expect(mapCountryList({ countries: [] })).toBeNull();
});
