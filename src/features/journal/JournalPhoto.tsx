import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { useAppSelector, useAppStore } from '../../app/hooks';
import { Button } from '../../shared/components/Button';
import { LoadingState } from '../../shared/components/FeedbackStates';
import { lightTheme } from '../../shared/theme/lightTheme';
import { selectFavouriteEntry } from '../favourites/favouritesSlice';
import { pickJournalPhoto, type PhotoPickIssue, type PhotoSource } from './photoPicker';
import { discardJournalPhotoDraft, storeJournalPhotoDraft, type JournalPhotoDraft } from './photoStorage';

type PhotoContext = { countryCode: string; ownerId: number; generation: string };

function discardQuietly(draft: JournalPhotoDraft | null) {
  if (draft) {
    try {
      discardJournalPhotoDraft(draft);
    } catch {
      // An old app-owned draft can be swept the next time its directory is used after launch.
    }
  }
}

function PhotoControls({ countryCode, ownerId, generation }: PhotoContext) {
  const appStore = useAppStore();
  const active = useRef(true);
  const pending = useRef(false);
  const currentDraft = useRef<JournalPhotoDraft | null>(null);
  const [draft, setDraft] = useState<JournalPhotoDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [issue, setIssue] = useState<PhotoPickIssue>();

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      discardQuietly(currentDraft.current);
      currentDraft.current = null;
    };
  }, []);

  function isCurrentJournal(): boolean {
    const state = appStore.getState();
    const { favourites } = state;
    return active.current && favourites.status === 'ready' &&
      favourites.ownerId === ownerId && favourites.generation === generation &&
      Boolean(selectFavouriteEntry(state, countryCode));
  }

  function updateDraft(value: JournalPhotoDraft | null) {
    currentDraft.current = value;
    setDraft(value);
  }

  async function choosePhoto(source: PhotoSource) {
    if (pending.current || !isCurrentJournal()) {
      return;
    }
    pending.current = true;
    setBusy(true);
    setIssue(undefined);
    let replacement: JournalPhotoDraft | null = null;
    try {
      const result = await pickJournalPhoto(source);
      if (!isCurrentJournal() || result.status === 'cancelled') {
        return;
      }
      if (result.status === 'error') {
        setIssue(result.issue);
        return;
      }

      replacement = await storeJournalPhotoDraft(ownerId, result.photo);
      if (!isCurrentJournal()) {
        return;
      }
      if (currentDraft.current) {
        discardJournalPhotoDraft(currentDraft.current);
      }
      updateDraft(replacement);
      replacement = null;
    } catch {
      if (isCurrentJournal()) {
        setIssue({ message: 'Could not prepare the photo. Try again or choose another image.' });
      }
    } finally {
      discardQuietly(replacement);
      pending.current = false;
      if (active.current) {
        setBusy(false);
      }
    }
  }

  function discard() {
    if (pending.current || !currentDraft.current || !isCurrentJournal()) {
      return;
    }
    try {
      discardJournalPhotoDraft(currentDraft.current);
      updateDraft(null);
      setIssue(undefined);
    } catch {
      setIssue({ message: 'Could not discard the photo draft. Try again.' });
    }
  }

  async function openSettings() {
    try {
      await Linking.openSettings();
    } catch {
      if (isCurrentJournal()) {
        setIssue({ message: 'Could not open Settings. You can change camera access from your device settings.' });
      }
    }
  }

  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>Travel photo</Text>
      {draft ? (
        <>
          <Image
            source={{ uri: draft.uri }}
            style={styles.preview}
            contentFit="contain"
            cachePolicy="none"
            accessible
            accessibilityLabel="Travel photo draft"
            onError={() => {
              if (currentDraft.current?.filename === draft.filename && isCurrentJournal()) {
                setIssue({ message: 'Could not display the photo draft. Choose another image.' });
              }
            }}
          />
          <Text style={styles.body}>This draft is discarded when you leave this screen.</Text>
        </>
      ) : (
        <Text style={styles.body}>Take a camera photo or choose one from your gallery.</Text>
      )}
      {busy ? <LoadingState label="Preparing photo…" /> : null}
      {issue ? (
        <>
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{issue.message}</Text>
          {issue.offerSettings ? <Button label="Open Settings" onPress={() => { void openSettings(); }} /> : null}
        </>
      ) : null}
      <View style={styles.actions}>
        <Button label={draft ? 'Retake photo' : 'Take photo'} disabled={busy} onPress={() => { void choosePhoto('camera'); }} />
        <Button label={draft ? 'Choose another photo' : 'Choose from gallery'} disabled={busy} onPress={() => { void choosePhoto('gallery'); }} />
        {draft ? <Button label="Discard photo draft" disabled={busy} onPress={discard} /> : null}
      </View>
    </View>
  );
}

export function JournalPhoto({ countryCode }: { countryCode: string }) {
  const favourites = useAppSelector((state) => state.favourites);
  const entry = useAppSelector((state) => selectFavouriteEntry(state, countryCode));

  if (favourites.status !== 'ready' || !entry) {
    return null;
  }
  return (
    <PhotoControls
      key={`${favourites.generation}:${countryCode}`}
      ownerId={favourites.ownerId}
      generation={favourites.generation}
      countryCode={countryCode}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    gap: lightTheme.spacing.md,
    padding: lightTheme.spacing.lg,
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
    borderRadius: lightTheme.radii.md,
    backgroundColor: lightTheme.colors.surface,
  },
  title: { ...lightTheme.typography.label, color: lightTheme.colors.primary },
  body: { ...lightTheme.typography.body, color: lightTheme.colors.muted },
  error: { ...lightTheme.typography.body, color: lightTheme.colors.error },
  preview: { width: '100%', aspectRatio: 1.5, maxHeight: 240, backgroundColor: lightTheme.colors.background },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: lightTheme.spacing.sm },
});
