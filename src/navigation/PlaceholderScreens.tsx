import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { useAppDispatch } from '../app/hooks';
import { closePreview, openPreview } from '../app/store';
import { Button } from '../shared/components/Button';
import { EmptyState } from '../shared/components/FeedbackStates';
import { Screen } from '../shared/components/Screen';
import { lightTheme } from '../shared/theme/lightTheme';
import type { AuthStackParamList, MainTabParamList, RootStackParamList } from './types';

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

export function LoginPlaceholder({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  const dispatch = useAppDispatch();

  return (
    <Placeholder title="TerraTrail" message="Sign-in is coming in a later milestone." includeBottomInset>
      <Button
        label="Open registration placeholder"
        onPress={() => navigation.navigate('Register')}
      />
      {__DEV__ ? (
        <Button label="Preview main tabs" onPress={() => dispatch(openPreview())} />
      ) : null}
    </Placeholder>
  );
}

export function RegisterPlaceholder() {
  return (
    <Placeholder
      title="Register"
      message="The registration form is coming in a later milestone."
      includeBottomInset
    />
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

  return (
    <Placeholder title="Profile" message="Account details are coming in a later milestone.">
      <Button label="Exit navigation preview" onPress={() => dispatch(closePreview())} />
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
