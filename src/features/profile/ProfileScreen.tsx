import Feather from '@expo/vector-icons/Feather';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { closePreview } from '../../app/store';
import type { MainTabParamList } from '../../navigation/types';
import { Button } from '../../shared/components/Button';
import { EmptyState } from '../../shared/components/FeedbackStates';
import { Screen } from '../../shared/components/Screen';
import { lightTheme } from '../../shared/theme/lightTheme';
import { selectAuthProfile, sessionCleared } from '../auth/authSlice';
import { clearSessionTokens } from '../auth/sessionStorage';
import { selectFavouriteEntries, selectFavouritesStatus } from '../favourites/favouritesSlice';

export function ProfileScreen({ navigation }: BottomTabScreenProps<MainTabParamList, 'Profile'>) {
  const profile = useAppSelector(selectAuthProfile);
  const entries = useAppSelector(selectFavouriteEntries);
  const collectionReady = useAppSelector(selectFavouritesStatus) === 'ready';
  const dispatch = useAppDispatch();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function signOut() {
    if (pending.current) {
      return;
    }
    pending.current = true;
    setBusy(true);
    setError(false);
    try {
      await clearSessionTokens();
      dispatch(closePreview());
      dispatch(sessionCleared());
    } catch {
      setError(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <Screen edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        {profile ? (
          <>
            <View style={styles.profile}>
              <View style={styles.icon}>
                <Feather name="user" size={26} color={lightTheme.colors.accent} accessible={false} />
              </View>
              <Text accessibilityRole="header" style={styles.name}>
                {profile.firstName} {profile.lastName}
              </Text>
              <Text style={styles.detail}>@{profile.username}</Text>
              <Text style={styles.detail}>{profile.email}</Text>
            </View>
            {collectionReady ? (
              <View style={styles.collection}>
                <Text accessibilityRole="header" style={styles.collectionTitle}>Your travel collection</Text>
                <View style={styles.metrics}>
                  <Text style={styles.metric}>Countries · {entries.length}</Text>
                  <Text style={styles.metric}>Notes · {entries.filter((entry) => entry.note).length}</Text>
                  <Text style={styles.metric}>Photos · {entries.filter((entry) => entry.photoFilename).length}</Text>
                </View>
                <Button label="View saved countries" variant="secondary" onPress={() => navigation.navigate('Favourites')} />
              </View>
            ) : null}
            {error ? (
              <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
                Could not remove the saved session. Try signing out again.
              </Text>
            ) : null}
            <Button
              label={busy ? 'Signing out…' : 'Sign out'}
              disabled={busy}
              onPress={() => { void signOut(); }}
            />
          </>
        ) : (
          <>
            <EmptyState title="Profile" message="Sign in to see your account details." />
            <Button label="Exit navigation preview" onPress={() => dispatch(closePreview())} />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    gap: lightTheme.spacing.md,
  },
  profile: {
    padding: lightTheme.spacing.lg,
    gap: lightTheme.spacing.sm,
    backgroundColor: lightTheme.colors.aqua,
    borderRadius: lightTheme.radii.lg,
  },
  icon: { alignSelf: 'flex-start', padding: lightTheme.spacing.md, backgroundColor: lightTheme.colors.surface, borderRadius: lightTheme.radii.md },
  name: { ...lightTheme.typography.display, color: lightTheme.colors.primary },
  detail: { ...lightTheme.typography.body, color: lightTheme.colors.muted },
  collection: { gap: lightTheme.spacing.md, padding: lightTheme.spacing.lg, backgroundColor: lightTheme.colors.surface, borderRadius: lightTheme.radii.md, borderWidth: 1, borderColor: lightTheme.colors.border },
  collectionTitle: { ...lightTheme.typography.heading, color: lightTheme.colors.primary },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: lightTheme.spacing.md },
  metric: { ...lightTheme.typography.label, color: lightTheme.colors.accent, flexShrink: 1 },
  error: { ...lightTheme.typography.body, color: lightTheme.colors.error },
});
