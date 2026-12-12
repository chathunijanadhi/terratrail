import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { RootStackParamList } from '../../navigation/types';
import { useAppSelector } from '../../app/hooks';
import { Screen } from '../../shared/components/Screen';
import { themedStyles } from '../../shared/theme/Appearance';
import { CountryFlag } from '../countries/CountryFlag';
import { FavouritesStatus } from '../favourites/FavouritesStatus';
import { selectFavouriteEntry } from '../favourites/favouritesSlice';
import { TravelJournal } from './TravelJournal';

export function JournalScreen({route}: NativeStackScreenProps<RootStackParamList, 'Journal'>) {
  const styles = useStyles();
  const {countryCode} = route.params;
  const entry = useAppSelector(state => selectFavouriteEntry(state, countryCode));
  return <Screen edges={['left','right','bottom']}>
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      contentContainerStyle={styles.content}>
      <View style={styles.header}>
        {entry ? <View style={styles.flag}><CountryFlag uri={entry.country.flagUrl} /></View> : null}
        <View style={styles.caption}>
          <Text accessibilityRole="header" style={styles.title}>{entry?.country.name ?? countryCode}</Text>
          <Text style={styles.subtitle}>Your notes and travel photo</Text>
        </View>
      </View>
      <FavouritesStatus />
      <TravelJournal key={countryCode} countryCode={countryCode} />
    </ScrollView>
  </Screen>;
}

const useStyles = themedStyles(theme => StyleSheet.create({
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: theme.spacing.md, paddingBottom: theme.spacing.xl },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md,
    padding: theme.spacing.lg, borderRadius: theme.radii.lg, backgroundColor: theme.colors.featureBackground,
  },
  flag: { width: 56, borderRadius: theme.radii.sm, overflow: 'hidden' },
  caption: { flex: 1, minWidth: 0 },
  title: { ...theme.typography.heading, color: theme.colors.featureText },
  subtitle: { ...theme.typography.supporting, color: theme.colors.featureAccent },
}));
