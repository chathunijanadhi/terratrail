import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Feather from '@expo/vector-icons/Feather';
import { skipToken } from '@reduxjs/toolkit/query';
import { useRef, type ComponentRef } from 'react';
import { Platform, RefreshControl, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { useAppSelector } from '../../app/hooks';
import type { RootStackParamList } from '../../navigation/types';
import { ErrorState, LoadingState } from '../../shared/components/FeedbackStates';
import { Screen } from '../../shared/components/Screen';
import { themedStyles, useAppearance } from '../../shared/theme/Appearance';
import { useScreenGutter } from '../../shared/theme/useScreenGutter';
import { FavouriteButton } from '../favourites/FavouriteButton';
import { FavouritesStatus } from '../favourites/FavouritesStatus';
import { selectFavouriteEntry } from '../favourites/favouritesSlice';
import { JournalPhoto } from '../journal/JournalPhoto';
import { PersonalNote } from '../journal/PersonalNote';
import { CountryFlag } from './CountryFlag';
import { normalizeCountryCode } from './countryMapper';
import { countriesApi, getCountryErrorMessage, useGetCountryByCodeQuery } from './countriesApi';
import type { CountryDetail, CountrySummary } from './types';

const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const detailEdges = ['left', 'right', 'bottom'] as const;

function countryFacts(summary: CountrySummary, country?: CountryDetail): [string, string | null][] {
  const facts: [string, string | null][] = [
    ['Country code', summary.code],
    ['Capital', summary.capital],
  ];
  if (country) {
    const currencies = country.currencies.map(({ name, code }) => name ? `${name} (${code})` : code);
    facts.push(
      ['Subregion', country.subregion],
      ['Population', country.population === null ? null : numberFormat.format(country.population)],
      ['Area', country.area === null ? null : `${numberFormat.format(country.area)} km²`],
      ['Languages', country.languages.join(', ')],
      ['Currencies', currencies.join(', ')],
      ['Time zones', country.timezones.join(', ')],
    );
  }
  return facts;
}

type CountryDetailsProps = Pick<NativeStackScreenProps<RootStackParamList, 'CountryDetails'>, 'route'>;

export function CountryDetailsScreen({ route }: CountryDetailsProps) {
  const styles = useStyles();
  const { theme } = useAppearance();
  const gutter = useScreenGutter();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const openedJournal = useRef<string>(undefined);
  const code = normalizeCountryCode(route.params?.countryCode);
  const savedCountry = useAppSelector((state) => code ? selectFavouriteEntry(state, code)?.country : undefined);
  const { currentData: country, isError, isFetching, error, refetch } = useGetCountryByCodeQuery(code ?? skipToken);
  const { cachedCountry } = countriesApi.endpoints.getCountries.useQueryState(undefined, {
    selectFromResult: ({ data }) => ({ cachedCountry: code ? data?.find((item) => item.code === code) : undefined }),
  });
  const errorCode = error?.code;
  const canUseCachedSummary = errorCode === 'network' || errorCode === 'timeout' || errorCode === 'service';
  const summary = country ?? savedCountry ?? (isFetching || canUseCachedSummary ? cachedCountry : undefined);

  function refresh() {
    if (code && !isFetching) {
      void refetch();
    }
  }

  function revealJournal({ nativeEvent }: LayoutChangeEvent) {
    if (route.params?.section === 'journal' && openedJournal.current !== route.key && scroll.current) {
      openedJournal.current = route.key;
      scroll.current.scrollTo({ y: nativeEvent.layout.y, animated: false });
    }
  }

  if (!code || !summary) {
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
        ref={scroll}
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: gutter }}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refresh} />}
      >
        <View style={styles.content}>
          <View style={styles.hero}>
            <View style={styles.heroTop}>
              <View style={styles.flag}><CountryFlag uri={summary.flagUrl} large /></View>
              <Text style={styles.heroLabel}>{summary.code}</Text>
            </View>
            <Text accessibilityRole="header" style={styles.title}>{summary.name}</Text>
            {summary.region ? (
              <View style={styles.sectionHeading}>
                <Feather name="map-pin" size={theme.sizes.iconSmall} color={theme.colors.featureAccent} accessible={false} />
                <Text style={styles.region}>{summary.region}</Text>
              </View>
            ) : null}
          </View>
          {!country ? <Text style={styles.label}>{savedCountry ? 'Saved country snapshot' : 'Country list snapshot'}</Text> : null}
          <FavouriteButton country={summary} />
          <FavouritesStatus />
          {!country && isFetching ? <LoadingState label="Loading country details…" /> : null}
          {isError ? (
            <ErrorState
              title="Could not refresh country details"
              message={getCountryErrorMessage(error)}
              onRetry={refresh}
            />
          ) : null}
          <View style={styles.facts}>
            <View style={styles.sectionHeading}>
              <Feather name="compass" size={theme.sizes.icon} color={theme.colors.accent} accessible={false} />
              <Text accessibilityRole="header" style={styles.sectionTitle}>Country facts</Text>
            </View>
            {countryFacts(summary, country).map(([label, value]) => value ? (
              <View key={label} style={styles.fact}>
                <Text style={[styles.label, { minWidth: 104 }]}>{label}</Text>
                <Text style={styles.value}>{value}</Text>
              </View>
            ) : null)}
          </View>
          <View onLayout={revealJournal} style={styles.journal} testID="travel-journal">
            <View style={styles.sectionHeading}>
              <Feather name="book-open" size={theme.sizes.icon} color={theme.colors.accent} accessible={false} />
              <Text accessibilityRole="header" style={styles.sectionTitle}>My travel journal</Text>
            </View>
            <PersonalNote key={code} countryCode={code} />
            <JournalPhoto countryCode={code} />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  centered: { justifyContent: 'center' },
  screen: { padding: 0 },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: lightTheme.spacing.md },
  hero: { backgroundColor: lightTheme.colors.featureBackground, borderRadius: lightTheme.radii.lg, padding: lightTheme.spacing.xl, gap: lightTheme.spacing.sm },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: lightTheme.spacing.sm },
  flag: { width: 92, maxWidth: '100%', borderRadius: lightTheme.radii.sm, overflow: 'hidden' },
  title: { ...lightTheme.typography.display, color: lightTheme.colors.featureText },
  heroLabel: {
    ...lightTheme.typography.label, color: lightTheme.colors.featureAccent, paddingHorizontal: lightTheme.spacing.md,
    paddingVertical: lightTheme.spacing.xs, borderWidth: 1, borderColor: 'rgba(249, 251, 248, 0.45)', borderRadius: lightTheme.radii.sm,
  },
  region: { ...lightTheme.typography.label, color: lightTheme.colors.featureText, flexShrink: 1 },
  journal: { gap: lightTheme.spacing.md, paddingTop: lightTheme.spacing.sm },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: lightTheme.spacing.sm },
  sectionTitle: { ...lightTheme.typography.heading, color: lightTheme.colors.primary, flexShrink: 1 },
  facts: {
    gap: lightTheme.spacing.md,
    padding: lightTheme.spacing.lg,
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
    borderRadius: lightTheme.radii.md,
    backgroundColor: lightTheme.colors.surface,
  },
  fact: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: lightTheme.colors.border },
  label: { ...lightTheme.typography.label, color: lightTheme.colors.muted },
  value: { flexGrow: 1, flexBasis: 140, ...lightTheme.typography.body, color: lightTheme.colors.text },
}));
