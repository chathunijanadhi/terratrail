import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View, type ListRenderItem } from 'react-native';

import { useAppSelector } from '../../app/hooks';
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { EmptyState } from '../../shared/components/FeedbackStates';
import { Screen } from '../../shared/components/Screen';
import { lightTheme } from '../../shared/theme/lightTheme';
import { selectAuthStatus } from '../auth/authSlice';
import { CountryCard } from '../countries/CountryCard';
import { FavouritesStatus } from './FavouritesStatus';
import { selectFavouriteEntries, selectFavouritesStatus } from './favouritesSlice';
import type { FavouriteEntry } from './types';

type FavouritesProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Favourites'>,
  NativeStackScreenProps<RootStackParamList, 'Main'>
>;

function Separator() {
  return <View style={styles.separator} />;
}

export function FavouritesScreen({ navigation }: FavouritesProps) {
  const openCountry = useCallback((countryCode: string) => {
    navigation.navigate('CountryDetails', { countryCode });
  }, [navigation]);
  const renderFavourite = useCallback<ListRenderItem<FavouriteEntry>>(({ item }) => (
    <CountryCard
      country={item.country}
      onPress={openCountry}
      showFavouriteAction
      noteSaved={Boolean(item.note)}
      photoSaved={Boolean(item.photoFilename)}
    />
  ), [openCountry]);
  const entries = useAppSelector(selectFavouriteEntries);
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';
  const ready = useAppSelector(selectFavouritesStatus) === 'ready';

  return (
    <Screen edges={['left', 'right']} style={styles.screen}>
      <FlatList
        data={entries}
        keyExtractor={(entry) => entry.country.code}
        renderItem={renderFavourite}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={styles.content}
        style={styles.list}
        ListHeaderComponent={(
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>Saved countries</Text>
            {ready ? <Text style={styles.count}>{entries.length} saved</Text> : null}
            <FavouritesStatus />
          </View>
        )}
        ListEmptyComponent={ready || !signedIn ? (
          <EmptyState
            title="No favourites yet"
            message={signedIn ? 'Save countries you would like to revisit.' : 'Sign in to save countries.'}
            action={{ label: 'Explore countries', onPress: () => navigation.navigate('Home') }}
          />
        ) : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 0 },
  list: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  content: { flexGrow: 1, padding: lightTheme.spacing.lg },
  header: { gap: lightTheme.spacing.sm, marginBottom: lightTheme.spacing.lg },
  title: { ...lightTheme.typography.heading, color: lightTheme.colors.primary },
  count: { ...lightTheme.typography.body, color: lightTheme.colors.muted },
  separator: { height: lightTheme.spacing.sm },
});
