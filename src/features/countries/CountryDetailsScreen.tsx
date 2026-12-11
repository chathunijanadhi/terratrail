import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { skipToken } from '@reduxjs/toolkit/query';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { RootStackParamList } from '../../navigation/types';
import { ErrorState, LoadingState } from '../../shared/components/FeedbackStates';
import { Screen } from '../../shared/components/Screen';
import { lightTheme } from '../../shared/theme/lightTheme';
import { FavouriteButton } from '../favourites/FavouriteButton';
import { FavouritesStatus } from '../favourites/FavouritesStatus';
import { CountryFlag } from './CountryFlag';
import { normalizeCountryCode } from './countryMapper';
import { getCountryErrorMessage, useGetCountryByCodeQuery } from './countriesApi';
import type { CountryDetail } from './types';

const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const detailEdges = ['left', 'right', 'bottom'] as const;

function countryFacts(country: CountryDetail): [string, string | null][] {
  const currencies = country.currencies.map(({ name, code }) => name ? `${name} (${code})` : code);
  return [
    ['Country code', country.code],
    ['Capital', country.capital],
    ['Region', country.region],
    ['Subregion', country.subregion],
    ['Population', country.population === null ? null : numberFormat.format(country.population)],
    ['Area', country.area === null ? null : `${numberFormat.format(country.area)} km²`],
    ['Languages', country.languages.join(', ')],
    ['Currencies', currencies.join(', ')],
    ['Time zones', country.timezones.join(', ')],
  ];
}

type CountryDetailsProps = Pick<NativeStackScreenProps<RootStackParamList, 'CountryDetails'>, 'route'>;

export function CountryDetailsScreen({ route }: CountryDetailsProps) {
  const code = normalizeCountryCode(route.params?.countryCode);
  const { currentData: country, isError, isFetching, error, refetch } = useGetCountryByCodeQuery(code ?? skipToken);

  function refresh() {
    if (code && !isFetching) {
      void refetch();
    }
  }

  if (!code || !country) {
    return (
      <Screen edges={detailEdges} style={styles.centered}>
        {!code || isError ? (
          <ErrorState
            title="Could not load country details"
            message={getCountryErrorMessage(code ? error : { code: 'invalid-code' })}
            onRetry={code ? refresh : undefined}
          />
        ) : (
          <LoadingState label="Loading country details…" />
        )}
      </Screen>
    );
  }

  return (
    <Screen edges={detailEdges} style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refresh} />}
      >
        <View style={styles.content}>
          <CountryFlag uri={country.flagUrl} large />
          <Text accessibilityRole="header" style={styles.title}>{country.name}</Text>
          <FavouriteButton country={country} />
          <FavouritesStatus />
          {isError ? (
            <ErrorState
              title="Could not refresh country details"
              message={getCountryErrorMessage(error)}
              onRetry={refresh}
            />
          ) : null}
          <View style={styles.facts}>
            {countryFacts(country).map(([label, value]) => value ? (
              <View key={label} style={styles.fact}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.value}>{value}</Text>
              </View>
            ) : null)}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center' },
  screen: { padding: 0 },
  scrollContent: { padding: lightTheme.spacing.lg },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: lightTheme.spacing.md },
  title: { ...lightTheme.typography.heading, color: lightTheme.colors.primary },
  facts: {
    gap: lightTheme.spacing.md,
    padding: lightTheme.spacing.lg,
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
    borderRadius: lightTheme.radii.md,
    backgroundColor: lightTheme.colors.surface,
  },
  fact: { gap: lightTheme.spacing.xs },
  label: { ...lightTheme.typography.label, color: lightTheme.colors.muted },
  value: { ...lightTheme.typography.body, color: lightTheme.colors.text },
});
