import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import Feather from '@expo/vector-icons/Feather';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ListRenderItem } from 'react-native';

import { useAppSelector } from '../../app/hooks';
import { appName } from '../../shared/brand';
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { EmptyState, ErrorState, LoadingState } from '../../shared/components/FeedbackStates';
import { Input } from '../../shared/components/Input';
import { BrandMark } from '../../shared/components/BrandMark';
import { Screen } from '../../shared/components/Screen';
import { IconButton } from '../../shared/components/IconButton';
import { useConnection } from '../../shared/network/Network';
import { featuredDestinations } from '../../shared/travelPhotography';
import { themedStyles, useAppearance } from '../../shared/theme/Appearance';
import { useScreenGutter } from '../../shared/theme/useScreenGutter';
import { selectAuthProfile } from '../auth/authSlice';
import { FavouritesStatus } from '../favourites/FavouritesStatus';
import { FavouriteButton } from '../favourites/FavouriteButton';
import { CountryCard } from './CountryCard';
import { DiscoveryGuide } from './DiscoveryGuide';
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
  const styles = useStyles();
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
                pressed && { opacity: 0.8 },
                (active) && styles.filterActive,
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
  const styles = useStyles();
  return <View style={styles.separator} />;
}

function FeaturedDestinations({ countries, onOpen }: {
  countries: CountrySummary[];
  onOpen: (code: string) => void;
}) {
  const styles = useStyles();
  const { theme: lightTheme } = useAppearance();
  const gutter = useScreenGutter();
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(160, Math.min(width - gutter * 2 - 24, 400));
  const destinations = featuredDestinations.flatMap(({ code, photo }) => {
    const country = countries.find((item) => item.code === code);
    return country ? [{ country, photo }] : [];
  });

  if (destinations.length < 2) return null;

  return (
    <View style={styles.filters}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Featured destinations</Text>
      <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.regions}>
        {destinations.map(({ country, photo }) => (
          <View key={country.code} style={[styles.featuredCard, { width: cardWidth }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Explore featured destination: ${country.name}`}
              onPress={() => onOpen(country.code)}
              style={({ pressed }) => [pressed && styles.featuredPressed]}
            >
              <Image source={photo.source} accessible={false} style={styles.featuredPhoto} contentFit="cover" />
              <View pointerEvents="none" style={styles.featuredArrow}>
                <Feather name="arrow-up-right" size={lightTheme.sizes.iconSmall} color={lightTheme.colors.primary} accessible={false} />
              </View>
              <View style={styles.featuredCaption}>
                <Text style={styles.sectionTitle}>{country.name}</Text>
                <Text style={styles.greeting}>{[country.capital, country.region].filter(Boolean).join(' · ')}</Text>
              </View>
            </Pressable>
            <View style={styles.featuredBookmark}>
              <FavouriteButton country={country} compact />
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

export function HomeScreen({ navigation }: HomeProps) {
  const styles = useStyles();
  const {theme: lightTheme} = useAppearance();
  const gutter = useScreenGutter();
  const connection = useConnection();
  const openCountry = useCallback((countryCode: string) => {
    navigation.navigate('CountryDetails', { countryCode });
  }, [navigation]);
  const renderCountry = useCallback<ListRenderItem<CountrySummary>>(({ item }) => (
    <CountryCard country={item} onPress={openCountry} showFavouriteAction />
  ), [openCountry]);
  const profile = useAppSelector(selectAuthProfile);
  const { data, isError, isFetching, error, refetch } = useGetCountriesQuery();
  const [search, setSearch] = useState('');
  const searchField = useRef<ComponentRef<typeof Input>>(null);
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
        contentContainerStyle={[styles.content, { padding: gutter }]}
        style={styles.list}
        ListHeaderComponent={(
          <View style={styles.header}>
            <View style={styles.intro}>
              <Image accessible={false} source={require('../../../assets/coastal-hero.jpg')} contentFit="cover" style={StyleSheet.absoluteFill} />
              <View pointerEvents="none" style={styles.introShade} />
              <View style={styles.introTop}>
                <View style={styles.brand}>
                  <BrandMark />
                  <Text style={styles.heroBrand}>{appName}</Text>
                </View>
                {profile ? (
                  <Pressable accessibilityRole="button" accessibilityLabel={`Open profile for ${profile.firstName}`}
                    style={({ pressed }) => [styles.profileShortcut, pressed && styles.featuredPressed]}
                    onPress={() => navigation.navigate('Profile')}>
                    <Text style={styles.welcome}>Hi, {profile.firstName}</Text>
                    <Feather name="arrow-up-right" size={lightTheme.sizes.iconSmall} color={lightTheme.colors.featureAccent} accessible={false} />
                  </Pressable>
                ) : null}
              </View>
              <Text accessibilityRole="header" style={styles.heroTitle}>Where to next?</Text>
              <Text style={styles.introSubtitle}>Explore countries and save the places you want to remember.</Text>
            </View>
            {connection === 'offline' ? <Text accessibilityLiveRegion="polite" style={styles.label}>Offline · Showing available destinations</Text> : null}
            {countries.length > 0 ? (
              <>
                <Input
                  ref={searchField}
                  label="Search countries"
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Country, capital, or code"
                  returnKeyType="search"
                  autoCapitalize="none"
                  autoCorrect={false}
                  leading={<Feather name="search" size={lightTheme.sizes.icon} color={lightTheme.colors.muted} accessible={false} />}
                  accessory={search ? <IconButton inline icon="x" label="Clear search" onPress={() => setSearch('')} /> : undefined}
                />
                {regions.length > 0 ? (
                  <RegionFilter regions={regions} selected={selectedRegion} onSelect={setRegion} />
                ) : null}
                {profile ? <DiscoveryGuide key={profile.id} ownerId={profile.id} onSearch={() => searchField.current?.focus()} onOpenFavourites={() => navigation.navigate('Favourites')} /> : null}
                {!searchTerm && !selectedRegion ? (
                  <FeaturedDestinations countries={countries} onOpen={openCountry} />
                ) : null}
                <View style={styles.listHeading}>
                  <Text accessibilityRole="header" style={styles.sectionTitle}>Destinations</Text>
                  <Text accessibilityLiveRegion="polite" style={styles.label}>
                    {visibleCountries.length} {visibleCountries.length === 1 ? 'country' : 'countries'}
                  </Text>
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

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  screen: { padding: 0 },
  list: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  content: { flexGrow: 1 },
  header: { gap: lightTheme.spacing.md, marginBottom: lightTheme.spacing.lg },
  introShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(9, 40, 43, 0.78)' },
  intro: { overflow: 'hidden', gap: lightTheme.spacing.sm, padding: lightTheme.spacing.lg, backgroundColor: lightTheme.colors.featureBackground, borderRadius: lightTheme.radii.lg },
  introTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: lightTheme.spacing.sm },
  brand: { flexDirection: 'row', alignItems: 'center', gap: lightTheme.spacing.sm },
  profileShortcut: {
    minHeight: lightTheme.sizes.touchTarget, maxWidth: '100%', flexDirection: 'row', alignItems: 'center',
    gap: lightTheme.spacing.xs, borderWidth: 1, borderColor: 'rgba(249, 251, 248, 0.45)',
    borderRadius: lightTheme.radii.sm, paddingHorizontal: lightTheme.spacing.sm,
  },
  welcome: { ...lightTheme.typography.label, color: lightTheme.colors.featureAccent, flexShrink: 1 },
  heroTitle: { ...lightTheme.typography.display, color: lightTheme.colors.featureText },
  heroBrand: { ...lightTheme.typography.label, color: lightTheme.colors.featureText },
  introSubtitle: { ...lightTheme.typography.supporting, color: lightTheme.colors.featureText },
  greeting: { ...lightTheme.typography.label, color: lightTheme.colors.text },
  featuredCard: {
    backgroundColor: lightTheme.colors.surface, borderRadius: lightTheme.radii.lg,
    borderWidth: 1, borderColor: lightTheme.colors.border, overflow: 'hidden',
  },
  featuredPhoto: { width: '100%', aspectRatio: 2.15, backgroundColor: lightTheme.colors.border },
  featuredArrow: {
    position: 'absolute', top: 10, end: 10, width: 32, height: 32,
    alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: lightTheme.colors.surface,
  },
  featuredCaption: { padding: lightTheme.spacing.md, paddingRight: 64, minHeight: 64, gap: lightTheme.spacing.xs },
  featuredBookmark: { position: 'absolute', right: lightTheme.spacing.xs, bottom: lightTheme.spacing.xs },
  featuredPressed: { opacity: 0.76 },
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
    borderRadius: 24,
    backgroundColor: lightTheme.colors.surface,
  },
  filterActive: { backgroundColor: lightTheme.colors.primary, borderColor: lightTheme.colors.primary },
  filterText: { ...lightTheme.typography.label, color: lightTheme.colors.primary },
  filterTextActive: { color: lightTheme.colors.surface },
  separator: { height: lightTheme.spacing.sm },
}));
