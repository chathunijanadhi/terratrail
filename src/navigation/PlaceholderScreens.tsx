import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { useAppSelector } from '../app/hooks';
import { selectAuthProfile } from '../features/auth/authSlice';
import { CountryCard } from '../features/countries/CountryCard';
import type { CountrySummary } from '../features/countries/types';
import { Button } from '../shared/components/Button';
import { EmptyState } from '../shared/components/FeedbackStates';
import { Screen } from '../shared/components/Screen';
import { lightTheme } from '../shared/theme/lightTheme';
import type { MainTabParamList, RootStackParamList } from './types';

const previewCountryCode = 'LK';
const previewCountry: CountrySummary = {
  code: previewCountryCode,
  name: 'Sri Lanka',
  capital: 'Sri Jayawardenepura Kotte',
  region: 'Asia',
  flagUrl: 'https://flagcdn.com/w320/lk.png',
};
const screenEdges = ['left', 'right'] as const;

type BrowseScreenProps<Route extends 'Home' | 'Favourites'> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, Route>,
  NativeStackScreenProps<RootStackParamList, 'Main'>
>;

type PlaceholderProps = {
  title: string;
  message: string;
  children?: ReactNode;
  includeBottomInset?: boolean;
};

function Placeholder({ title, message, children, includeBottomInset = false }: PlaceholderProps) {
  return (
    <Screen edges={includeBottomInset ? [...screenEdges, 'bottom'] : screenEdges}>
      <ScrollView contentContainerStyle={styles.content}>
        <EmptyState title={title} message={message} />
        {children}
      </ScrollView>
    </Screen>
  );
}

export function HomePlaceholder({ navigation }: BrowseScreenProps<'Home'>) {
  const profile = useAppSelector(selectAuthProfile);

  return (
    <Placeholder
      title={profile ? `Welcome, ${profile.firstName}` : 'Home'}
      message="The country list is coming in a later milestone."
    >
      <Text style={styles.previewLabel}>Sample country</Text>
      <CountryCard
        country={previewCountry}
        onPress={(countryCode) => navigation.navigate('CountryDetails', { countryCode })}
      />
    </Placeholder>
  );
}

export function FavouritesPlaceholder({ navigation }: BrowseScreenProps<'Favourites'>) {
  return (
    <Placeholder title="Favourites" message="Saved countries are coming in a later milestone.">
      <Button
        label="Preview saved country details"
        onPress={() => navigation.navigate('CountryDetails', { countryCode: previewCountryCode })}
      />
    </Placeholder>
  );
}

export function CountryDetailsPlaceholder({
  route,
}: NativeStackScreenProps<RootStackParamList, 'CountryDetails'>) {
  return (
    <Placeholder
      title="Country details"
      message={`Preview for ${route.params.countryCode}. Country data is coming in a later milestone.`}
      includeBottomInset
    />
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: lightTheme.spacing.md,
  },
  previewLabel: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.muted,
  },
});
