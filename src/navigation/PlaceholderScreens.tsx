import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { closePreview } from '../app/store';
import { selectAuthStatus } from '../features/auth/authSlice';
import { Button } from '../shared/components/Button';
import { EmptyState } from '../shared/components/FeedbackStates';
import { Screen } from '../shared/components/Screen';
import { lightTheme } from '../shared/theme/lightTheme';
import type { MainTabParamList, RootStackParamList } from './types';

const previewCountryCode = 'LK';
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
  return (
    <Placeholder title="Home" message="The country list is coming in a later milestone.">
      <Button
        label="Preview country details"
        onPress={() => navigation.navigate('CountryDetails', { countryCode: previewCountryCode })}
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

export function ProfilePlaceholder() {
  const dispatch = useAppDispatch();
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';

  return (
    <Placeholder title="Profile" message="Account details are coming in a later milestone.">
      {!signedIn ? (
        <Button label="Exit navigation preview" onPress={() => dispatch(closePreview())} />
      ) : null}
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
});
