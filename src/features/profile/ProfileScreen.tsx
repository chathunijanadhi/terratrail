import { GlassLayer } from '../../shared/components/GlassLayer';
import Feather from '@expo/vector-icons/Feather';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { closePreview } from '../../app/store';
import type { MainTabParamList } from '../../navigation/types';
import { Button } from '../../shared/components/Button';
import { EmptyState } from '../../shared/components/FeedbackStates';
import { Screen } from '../../shared/components/Screen';
import { themedStyles, useAppearance } from '../../shared/theme/Appearance';
import { selectAuthProfile, sessionCleared } from '../auth/authSlice';
import { clearSessionTokens } from '../auth/sessionStorage';
import { selectFavouriteEntries, selectFavouritesStatus } from '../favourites/favouritesSlice';

export function ProfileScreen({ navigation }: BottomTabScreenProps<MainTabParamList, 'Profile'>) {
  const styles = useStyles();
  const { theme: lightTheme, preference, choose } = useAppearance();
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
                <Text style={styles.initials}>{[profile.firstName, profile.lastName].map((name) => Array.from(name)[0]).join('').toUpperCase()}</Text>
              </View>
              <View style={styles.identity}>
                <Text accessibilityRole="header" style={styles.name}>
                  {profile.firstName} {profile.lastName}
                </Text>
                <Text style={styles.handle}>@{profile.username}</Text>
                <Text style={styles.detail}>{profile.email}</Text>
              </View>
            </View>
            {collectionReady ? (
              <View style={styles.collection}>
                <GlassLayer />
                <Text accessibilityRole="header" style={styles.collectionTitle}>Your travel collection</Text>
                <View style={styles.metrics}>
                  <Text style={styles.metric}>Countries · {entries.length}</Text>
                  <Text style={styles.metric}>Notes · {entries.filter((entry) => entry.note).length}</Text>
                  <Text style={styles.metric}>Photos · {entries.filter((entry) => entry.photoFilename).length}</Text>
                </View>
                <Button label="View saved countries" variant="secondary" icon="bookmark" onPress={() => navigation.navigate('Favourites')} />
              </View>
            ) : null}
            <View style={styles.collection}>
              <GlassLayer />
              <Text accessibilityRole="header" style={styles.collectionTitle}>Appearance</Text>
              <View style={styles.metrics} accessibilityRole="radiogroup">{(['system', 'light', 'dark'] as const).map(mode => (
                <Pressable key={mode} accessibilityRole="radio" accessibilityState={{checked: preference === mode}}
                  onPress={() => choose(mode)} style={({ pressed }) => [styles.choice, (pressed || preference === mode) && styles.selectedChoice]}>
                  <Feather name={mode === 'system' ? 'smartphone' : mode === 'light' ? 'sun' : 'moon'} size={lightTheme.sizes.iconSmall} color={lightTheme.colors.accent} accessible={false} />
                  <Text style={styles.choiceLabel}>{mode === 'system' ? 'Device' : mode === 'light' ? 'Light' : 'Dark'}</Text>
                </Pressable>
              ))}</View>
            </View>
            {error ? (
              <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
                Could not remove the saved session. Try signing out again.
              </Text>
            ) : null}
            <Button
              label={busy ? 'Signing out…' : 'Sign out'}
              disabled={busy}
              busy={busy}
              icon="log-out"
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

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    gap: lightTheme.spacing.md,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: lightTheme.spacing.xl,
    gap: lightTheme.spacing.md,
    backgroundColor: lightTheme.colors.featureBackground,
    borderRadius: lightTheme.radii.lg,
  },
  icon: { alignSelf: 'flex-start', padding: lightTheme.spacing.md, backgroundColor: lightTheme.colors.featureAccent, borderRadius: lightTheme.radii.md },
  identity: { flex: 1, minWidth: 0, gap: lightTheme.spacing.xs },
  initials: { ...lightTheme.typography.label, color: '#103B43' },
  name: { ...lightTheme.typography.heading, color: lightTheme.colors.featureText },
  handle: { ...lightTheme.typography.label, color: lightTheme.colors.featureAccent },
  detail: { ...lightTheme.typography.supporting, color: lightTheme.colors.featureText },
  collection: { overflow: 'hidden', gap: lightTheme.spacing.md, padding: lightTheme.spacing.lg, backgroundColor: 'transparent', borderRadius: lightTheme.radii.md, borderWidth: 1, borderColor: lightTheme.colors.border },
  collectionTitle: { ...lightTheme.typography.heading, color: lightTheme.colors.primary },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: lightTheme.spacing.md },
  choice: {
    minHeight: lightTheme.sizes.touchTarget, maxWidth: '100%', flexDirection: 'row', alignItems: 'center',
    gap: lightTheme.spacing.xs, paddingHorizontal: lightTheme.spacing.sm, borderRadius: lightTheme.radii.sm,
    borderWidth: 1, borderColor: lightTheme.colors.controlBorder,
  },
  selectedChoice: { borderColor: lightTheme.colors.accent, backgroundColor: lightTheme.colors.aqua },
  choiceLabel: { ...lightTheme.typography.label, color: lightTheme.colors.primary, flexShrink: 1 },
  metric: { backgroundColor: lightTheme.colors.skyMist, borderRadius: 12, padding: 10, ...lightTheme.typography.label, color: lightTheme.colors.accent, flexShrink: 1 },
  error: { ...lightTheme.typography.body, color: lightTheme.colors.error },
}));
