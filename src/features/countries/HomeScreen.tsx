import Feather from '@expo/vector-icons/Feather';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View, type ListRenderItem } from 'react-native';

import { useAppSelector } from '../../app/hooks';
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { EmptyState, ErrorState, LoadingState } from '../../shared/components/FeedbackStates';
import { Input } from '../../shared/components/Input';
import { Screen } from '../../shared/components/Screen';
import { TravelHero } from '../../shared/components/TravelHero';
import { lightTheme } from '../../shared/theme/lightTheme';
import { selectAuthProfile } from '../auth/authSlice';
import { FavouritesStatus } from '../favourites/FavouritesStatus';
import { CountryCard } from './CountryCard';
import { getCountryErrorMessage, useGetCountriesQuery } from './countriesApi';
import type { CountrySummary } from './types';

type HomeProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList, 'Main'>
>;

const noCountries: CountrySummary[] = [];

function searchText(value: string): string {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function RegionFilter({ regions, selected, onSelect }: {
  regions: string[];
  selected: string | null;
  onSelect: (region: string | null) => void;
}) {
  return (
    <View style={styles.filters}>
      <Text style={styles.label}>Region</Text>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.regions}>
        {[null, ...regions].map((region) => {
          const active = region === selected;
          return (
            <Pressable
              key={region ?? 'all'}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onSelect(region)}
              style={({ pressed }) => [
                styles.filter,
                (active || pressed) && styles.filterActive,
              ]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{region ?? 'All regions'}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function CountrySeparator() {
  return <View style={styles.separator} />;
}

export function HomeScreen({ navigation }: HomeProps) {
  const openCountry = useCallback((countryCode: string) => {
    navigation.navigate('CountryDetails', { countryCode });
  }, [navigation]);
  const renderCountry = useCallback<ListRenderItem<CountrySummary>>(({ item }) => (
    <CountryCard country={item} onPress={openCountry} showFavouriteAction />
  ), [openCountry]);
  const profile = useAppSelector(selectAuthProfile);
  const { data, isError, isFetching, error, refetch } = useGetCountriesQuery();
  const [search, setSearch] = useState('');
  const searchInput = useRef<ComponentRef<typeof Input>>(null);
  const [region, setRegion] = useState<string | null>(null);

  const countries = data ?? noCountries;
  const regions = useMemo(() => [...new Set(countries
    .map((country) => country.region)
    .filter((value) => value !== null))].sort(), [countries]);
  const selectedRegion = region && regions.includes(region) ? region : null;
  const searchTerm = searchText(search);
  const visibleCountries = useMemo(() => countries.filter((country) => (
    (!selectedRegion || country.region === selectedRegion) &&
    (!searchTerm || [country.name, country.capital, country.code]
      .some((value) => value && searchText(value).includes(searchTerm)))
  )), [countries, searchTerm, selectedRegion]);

  function refresh() {
    if (!isFetching) {
      void refetch();
    }
  }

  const hasData = data !== undefined;
  const emptyState = !hasData && !isError ? (
    <LoadingState label="Loading countries…" />
  ) : isError && !countries.length ? (
    <ErrorState title="Could not load countries" message={getCountryErrorMessage(error)} onRetry={refresh} />
  ) : countries.length ? (
    <EmptyState
      title="No matching countries"
      message="Try a different search or region."
      action={{ label: 'Clear filters', onPress: () => { setSearch(''); setRegion(null); } }}
    />
  ) : (
    <EmptyState title="No countries available" message="Pull down to refresh the list." />
  );

  return (
    <Screen edges={['top', 'left', 'right']} style={styles.screen}>
      <FlatList
        testID="country-list"
        data={visibleCountries}
        keyExtractor={(country) => country.code}
        renderItem={renderCountry}
        ItemSeparatorComponent={CountrySeparator}
        refreshing={hasData && isFetching}
        onRefresh={hasData ? refresh : undefined}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        style={styles.list}
        ListHeaderComponent={(
          <View style={styles.header}>
            <TravelHero>
              <Feather name="compass" size={27} color={lightTheme.colors.amber} accessible={false} />
              <Text accessibilityRole="header" style={styles.heroTitle}>
                {profile ? `Welcome, ${profile.firstName}` : 'Explore countries'}
              </Text>
              <Text style={styles.heroBody}>Find a destination for your travel journal.</Text>
              {countries.length ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Start a country search"
                  onPress={() => searchInput.current?.focus()}
                  style={({ pressed }) => [styles.heroAction, pressed && styles.pressed]}
                >
                  <Feather name="search" size={17} color={lightTheme.colors.primary} accessible={false} />
                  <Text style={styles.heroActionLabel}>Find a country</Text>
                </Pressable>
              ) : null}
            </TravelHero>
            {countries.length > 0 ? (
              <>
                <Input
                  ref={searchInput}
                  label="Search countries"
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Country, capital, or code"
                  returnKeyType="search"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {search ? (
                  <Pressable accessibilityRole="button" onPress={() => setSearch('')} style={styles.clear}>
                    <Text style={styles.clearLabel}>Clear search</Text>
                  </Pressable>
                ) : null}
                {regions.length > 0 ? (
                  <RegionFilter regions={regions} selected={selectedRegion} onSelect={setRegion} />
                ) : null}
                <View style={styles.listHeading}>
                  <Text accessibilityRole="header" style={styles.sectionTitle}>Destinations</Text>
                  <Text accessibilityLiveRegion="polite" style={styles.label}>{visibleCountries.length} countries</Text>
                </View>
              </>
            ) : null}
            {isError && countries.length > 0 ? (
              <ErrorState title="Could not refresh countries" message={getCountryErrorMessage(error)} onRetry={refresh} />
            ) : null}
            <FavouritesStatus />
          </View>
        )}
        ListEmptyComponent={emptyState}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 0 },
  list: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  content: { flexGrow: 1, padding: lightTheme.spacing.lg },
  header: { gap: lightTheme.spacing.md, marginBottom: lightTheme.spacing.lg },
  heroTitle: { ...lightTheme.typography.display, color: lightTheme.colors.surface },
  heroBody: { ...lightTheme.typography.body, color: lightTheme.colors.surface },
  heroAction: {
    alignSelf: 'flex-start', minHeight: 48, flexDirection: 'row', alignItems: 'center',
    gap: lightTheme.spacing.sm, marginTop: lightTheme.spacing.xs,
    paddingHorizontal: lightTheme.spacing.md, paddingVertical: lightTheme.spacing.sm,
    borderRadius: lightTheme.radii.sm, backgroundColor: lightTheme.colors.amber,
  },
  pressed: { opacity: 0.8 },
  heroActionLabel: { ...lightTheme.typography.label, color: lightTheme.colors.primary, flexShrink: 1 },
  clear: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  clearLabel: { ...lightTheme.typography.label, color: lightTheme.colors.accent },
  listHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: lightTheme.spacing.sm },
  sectionTitle: { ...lightTheme.typography.heading, color: lightTheme.colors.primary },
  label: { ...lightTheme.typography.label, color: lightTheme.colors.text },
  filters: { gap: lightTheme.spacing.xs },
  regions: { gap: lightTheme.spacing.sm, paddingBottom: lightTheme.spacing.xs },
  filter: {
    minHeight: 48,
    minWidth: 48,
    maxWidth: '100%',
    justifyContent: 'center',
    paddingHorizontal: lightTheme.spacing.md,
    paddingVertical: lightTheme.spacing.xs,
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
    borderRadius: lightTheme.radii.sm,
    backgroundColor: lightTheme.colors.surface,
  },
  filterActive: { backgroundColor: lightTheme.colors.primary, borderColor: lightTheme.colors.primary },
  filterText: { ...lightTheme.typography.label, color: lightTheme.colors.primary },
  filterTextActive: { color: lightTheme.colors.surface },
  separator: { height: lightTheme.spacing.sm },
});
