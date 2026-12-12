import { Image } from 'expo-image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';

import { useAppSelector, useAppStore } from '../../app/hooks';
import { Button } from '../../shared/components/Button';
import { LoadingState } from '../../shared/components/FeedbackStates';
import { ResponsiveActions } from '../../shared/components/ResponsiveActions';
import { lightTheme } from '../../shared/theme/lightTheme';
import { selectCanChangeFavourites, selectFavouriteEntry } from '../favourites/favouritesSlice';
import { removeFavouritePhoto, saveFavouritePhoto, type PhotoJournalScope } from '../favourites/favouritesSync';
import { pickJournalPhoto, type PhotoPickIssue, type PhotoSource } from './photoPicker';
import { discardJournalPhotoDraft, getSavedJournalPhotoUri, storeJournalPhotoDraft, type JournalPhotoDraft } from './photoStorage';

function discardQuietly(draft: JournalPhotoDraft | null) {
  if (draft) {
    try {
      discardJournalPhotoDraft(draft);
    } catch {
      // An old app-owned draft can be swept the next time its directory is used after launch.
    }
  }
}

function PhotoControls({ savedFilename, ...scope }: PhotoJournalScope & { savedFilename?: string }) {
  const { countryCode, ownerId, generation } = scope;
  const appStore = useAppStore();
  const canChange = useAppSelector(selectCanChangeFavourites);
  const active = useRef(true);
  const pending = useRef(false);
  const currentDraft = useRef<JournalPhotoDraft | null>(null);
  const savingDraft = useRef<JournalPhotoDraft | null>(null);
  const [draft, setDraft] = useState<JournalPhotoDraft | null>(null);
  const [activity, setActivity] = useState<string>();
  const [issue, setIssue] = useState<PhotoPickIssue>();
  const [brokenFilename, setBrokenFilename] = useState<string>();
  const [brokenDraft, setBrokenDraft] = useState<string>();
  const savedUri = useMemo(
    () => savedFilename ? getSavedJournalPhotoUri(ownerId, savedFilename) : null,
    [ownerId, savedFilename],
  );

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      if (currentDraft.current !== savingDraft.current) {
        discardQuietly(currentDraft.current);
      }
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
    setBrokenDraft(undefined);
  }

  function begin(message: string) {
    pending.current = true;
    setActivity(message);
    setIssue(undefined);
  }

  function finish() {
    pending.current = false;
    if (active.current) {
      setActivity(undefined);
    }
  }

  async function choosePhoto(source: PhotoSource) {
    if (pending.current || !isCurrentJournal()) {
      return;
    }
    begin('Preparing photo…');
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
      finish();
    }
  }

  async function save() {
    const candidate = currentDraft.current;
    if (pending.current || !canChange || !candidate || candidate.filename === brokenDraft || !isCurrentJournal()) {
      return;
    }
    begin('Saving photo…');
    savingDraft.current = candidate;
    try {
      if (await appStore.dispatch(saveFavouritePhoto(scope, candidate))) {
        if (isCurrentJournal()) {
          updateDraft(null);
        }
      } else if (isCurrentJournal()) {
        setIssue({ message: 'Could not save the photo. Your draft is still here. Try again.' });
      }
    } finally {
      savingDraft.current = null;
      if (currentDraft.current !== candidate || !isCurrentJournal()) {
        discardQuietly(candidate);
      }
      finish();
    }
  }

  async function remove() {
    if (pending.current || !canChange || !savedFilename || !isCurrentJournal()) {
      return;
    }
    begin('Removing photo…');
    try {
      if (!await appStore.dispatch(removeFavouritePhoto(scope, savedFilename)) && isCurrentJournal()) {
        setIssue({ message: 'Could not remove the photo. Try again.' });
      }
    } finally {
      finish();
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
                setBrokenDraft(draft.filename);
                setIssue({ message: 'Could not display the photo draft. Choose another image.' });
              }
            }}
          />
          <Text style={styles.body}>This draft is discarded when you leave this screen.</Text>
        </>
      ) : savedFilename ? (
        savedUri && brokenFilename !== savedFilename ? (
          <Image
            key={savedFilename}
            source={{ uri: savedUri }}
            style={styles.preview}
            contentFit="contain"
            cachePolicy="none"
            accessible
            accessibilityLabel="Saved travel photo"
            onError={() => {
              if (isCurrentJournal()) {
                setBrokenFilename(savedFilename);
              }
            }}
          />
        ) : (
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
            The saved photo is unavailable. You can replace or remove it.
          </Text>
        )
      ) : (
        <Text style={styles.body}>Take a camera photo or choose one from your gallery.</Text>
      )}
      {activity ? <LoadingState label={activity} /> : null}
      {issue ? (
        <>
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{issue.message}</Text>
          {issue.offerSettings ? <Button label="Open Settings" onPress={() => { void openSettings(); }} /> : null}
        </>
      ) : null}
      <ResponsiveActions>
        {draft ? (
          <Button label="Save photo" disabled={Boolean(activity) || !canChange || brokenDraft === draft.filename} onPress={() => { void save(); }} />
        ) : null}
        <Button label={draft || savedFilename ? 'Retake photo' : 'Take photo'} variant={draft ? 'secondary' : 'primary'} disabled={Boolean(activity)} onPress={() => { void choosePhoto('camera'); }} />
        <Button label={draft || savedFilename ? 'Choose another photo' : 'Choose from gallery'} variant="secondary" disabled={Boolean(activity)} onPress={() => { void choosePhoto('gallery'); }} />
        {draft ? <Button label="Discard photo draft" variant="secondary" disabled={Boolean(activity)} onPress={discard} /> : null}
        {!draft && savedFilename ? (
          <Button label="Remove photo" variant="secondary" disabled={Boolean(activity) || !canChange} onPress={() => { void remove(); }} />
        ) : null}
      </ResponsiveActions>
    </View>
  );
}

export function JournalPhoto({ countryCode }: { countryCode: string }) {
  const favourites = useAppSelector((state) => state.favourites);
  const entry = useAppSelector((state) => selectFavouriteEntry(state, countryCode));

  if (favourites.status !== 'ready' || !entry) {
    return null;
  }
  if (Platform.OS === 'web') {
    return (
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>Travel photo</Text>
        <Text style={styles.body}>Open TerraTrail on Android or iOS to view or attach your travel photo. You can still edit your note in the browser.</Text>
      </View>
    );
  }
  return (
    <PhotoControls
      key={`${favourites.generation}:${countryCode}`}
      ownerId={favourites.ownerId}
      generation={favourites.generation}
      countryCode={countryCode}
      savedFilename={entry.photoFilename}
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
});
