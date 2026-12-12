import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View, type ListRenderItem } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { closePreview } from '../../app/store';
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { EmptyState } from '../../shared/components/FeedbackStates';
import { Button } from '../../shared/components/Button';
import { Screen } from '../../shared/components/Screen';
import { lightTheme } from '../../shared/theme/lightTheme';
import { useScreenGutter } from '../../shared/theme/useScreenGutter';
import { selectAuthProfile, selectAuthStatus } from '../auth/authSlice';
import { CountryCard } from '../countries/CountryCard';
import { useSavedJournalPhoto } from '../journal/useSavedJournalPhoto';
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

function JournalThumbnail({ ownerId, filename }: { ownerId?: number; filename?: string }) {
  const uri = useSavedJournalPhoto(ownerId, filename);
  return uri ? <Image source={{ uri }} cachePolicy="none" contentFit="cover" style={styles.thumbnail} accessible={false} /> : null;
}

export function FavouritesScreen({ navigation }: FavouritesProps) {
  const gutter = useScreenGutter();
  const ownerId = useAppSelector(selectAuthProfile)?.id;
  const openCountry = useCallback((countryCode: string) => {
    navigation.navigate('CountryDetails', { countryCode });
  }, [navigation]);
  const renderFavourite = useCallback<ListRenderItem<FavouriteEntry>>(({ item }) => {
    return (
      <View style={styles.entry}>
        <CountryCard
          country={item.country}
          onPress={openCountry}
          showFavouriteAction
          noteSaved={Boolean(item.note)}
          photoSaved={Boolean(item.photoFilename)}
        />
        <View style={styles.journalPreview}>
          <View style={styles.previewRow}>
            <JournalThumbnail ownerId={ownerId} filename={item.photoFilename} />
            <Text numberOfLines={2} style={styles.previewText}>
              {item.note || (item.photoFilename ? 'Travel photo saved' : 'No journal entries yet')}
            </Text>
          </View>
          <Button
            label={`Open journal for ${item.country.name}`}
            variant="secondary"
            onPress={() => navigation.navigate('CountryDetails', { countryCode: item.country.code, section: 'journal' })}
          />
        </View>
      </View>
    );
  }, [navigation, openCountry, ownerId]);
  const entries = useAppSelector(selectFavouriteEntries);
  const dispatch = useAppDispatch();
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';
  const ready = useAppSelector(selectFavouritesStatus) === 'ready';

  return (
    <Screen edges={['top', 'left', 'right']} style={styles.screen}>
      <FlatList
        data={entries}
        keyExtractor={(entry) => entry.country.code}
        renderItem={renderFavourite}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={[styles.content, { padding: gutter }]}
        style={styles.list}
        ListHeaderComponent={(
          <View style={styles.header}>
            <View style={styles.banner}>
              <Feather name="bookmark" size={25} color={lightTheme.colors.accent} accessible={false} />
              <Text accessibilityRole="header" style={styles.title}>Saved countries</Text>
              {ready ? <Text style={styles.count}>{entries.length} saved</Text> : null}
            </View>
            <FavouritesStatus />
          </View>
        )}
        ListEmptyComponent={ready || !signedIn ? (
          <View style={styles.empty}>
            <EmptyState
              title="No favourites yet"
              message={signedIn ? 'Save countries you would like to revisit.' : 'Sign in to save countries.'}
              action={{ label: 'Explore countries', onPress: () => navigation.navigate('Home') }}
            />
            {signedIn ? null : <Button label="Go to sign in" variant="secondary" onPress={() => dispatch(closePreview())} />}
          </View>
        ) : undefined}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 0 },
  list: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  content: { flexGrow: 1 },
  header: { gap: lightTheme.spacing.sm, marginBottom: lightTheme.spacing.lg },
  banner: { padding: lightTheme.spacing.xl, gap: lightTheme.spacing.sm, borderRadius: lightTheme.radii.lg, backgroundColor: lightTheme.colors.aqua },
  empty: { gap: lightTheme.spacing.sm },
  title: { ...lightTheme.typography.display, color: lightTheme.colors.primary },
  count: { ...lightTheme.typography.body, color: lightTheme.colors.muted },
  separator: { height: lightTheme.spacing.sm },
  entry: { backgroundColor: lightTheme.colors.surface, borderRadius: lightTheme.radii.md, ...lightTheme.elevation.low },
  journalPreview: { gap: lightTheme.spacing.sm, padding: lightTheme.spacing.md },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: lightTheme.spacing.md },
  previewText: { ...lightTheme.typography.supporting, color: lightTheme.colors.muted, flex: 1 },
  thumbnail: { width: 40, height: 40, borderRadius: lightTheme.radii.sm, backgroundColor: lightTheme.colors.background },
});
