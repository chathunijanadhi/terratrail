import { StyleSheet, Text, View } from 'react-native';

import { useAppSelector } from '../../app/hooks';
import { ScreenHeader } from '../../shared/components/ScreenHeader';
import { themedStyles } from '../../shared/theme/Appearance';
import { selectAuthStatus } from '../auth/authSlice';
import { selectFavouriteEntry, selectFavouritesStatus } from '../favourites/favouritesSlice';
import { JournalPhoto } from './JournalPhoto';
import { PersonalNote } from './PersonalNote';

export function TravelJournal({ countryCode }: { countryCode: string }) {
  const styles = useStyles();
  const entry = useAppSelector((state) => selectFavouriteEntry(state, countryCode));
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';
  const ready = useAppSelector(selectFavouritesStatus) === 'ready';
  if (!signedIn || !ready) {
    return null;
  }
  return (
    <View style={styles.journal}>
      <ScreenHeader title="My travel journal" level="section" />
      {!entry ? (
        <Text style={styles.message}>Save this country to favourites to add personal notes and photos.</Text>
      ) : (
        <>
          {!entry.note && !entry.photoFilename ? <Text style={styles.message}>No journal entries for this country yet.</Text> : null}
          <PersonalNote key={countryCode} countryCode={countryCode} />
          <JournalPhoto countryCode={countryCode} />
        </>
      )}
    </View>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  journal: { gap: lightTheme.spacing.md, paddingTop: lightTheme.spacing.sm },
  message: { ...lightTheme.typography.body, color: lightTheme.colors.muted },
}));
