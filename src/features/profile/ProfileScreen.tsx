import Feather from '@expo/vector-icons/Feather';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { closePreview } from '../../app/store';
import { Button } from '../../shared/components/Button';
import { EmptyState } from '../../shared/components/FeedbackStates';
import { Screen } from '../../shared/components/Screen';
import { lightTheme } from '../../shared/theme/lightTheme';
import { selectAuthProfile, sessionCleared } from '../auth/authSlice';
import { clearSessionTokens } from '../auth/sessionStorage';

export function ProfileScreen() {
  const profile = useAppSelector(selectAuthProfile);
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
    padding: lightTheme.spacing.xl,
    gap: lightTheme.spacing.sm,
    backgroundColor: lightTheme.colors.aqua,
    borderRadius: lightTheme.radii.lg,
  },
  icon: { alignSelf: 'flex-start', padding: lightTheme.spacing.md, backgroundColor: lightTheme.colors.surface, borderRadius: lightTheme.radii.md },
  name: { ...lightTheme.typography.display, color: lightTheme.colors.primary },
  detail: { ...lightTheme.typography.body, color: lightTheme.colors.muted },
  error: { ...lightTheme.typography.body, color: lightTheme.colors.error },
});
