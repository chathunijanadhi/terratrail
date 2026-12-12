import { GlassLayer } from '../../shared/components/GlassLayer';
import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/Input';
import { ResponsiveActions } from '../../shared/components/ResponsiveActions';
import { themedStyles } from '../../shared/theme/Appearance';
import { selectAuthStatus } from '../auth/authSlice';
import { selectCanChangeFavourites, selectFavouriteEntry, selectFavouritesStatus } from '../favourites/favouritesSlice';
import { saveFavouriteNote } from '../favourites/favouritesSync';
import { NOTE_MAX_LENGTH, noteSchema } from './noteValidation';

function NoteEditor({ countryCode, note, onClose }: { countryCode: string; note: string; onClose: (saved?: boolean) => void }) {
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const canSave = useAppSelector(selectCanChangeFavourites);
  const [draft, setDraft] = useState(note);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);

  async function save() {
    if (pending.current || !canSave) {
      return;
    }
    const validation = noteSchema.safeParse(draft);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message);
      return;
    }
    pending.current = true;
    setSaving(true);
    setError(undefined);
    try {
      if (await dispatch(saveFavouriteNote(countryCode, draft))) {
        Keyboard.dismiss();
        onClose(true);
      } else {
        setError('Could not save your note. Your draft is still here. Try again.');
      }
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <View style={styles.section}>
      <Input
        label="Your travel note"
        value={draft}
        onChangeText={(value) => { setDraft(value); setError(undefined); }}
        multiline
        maxLength={NOTE_MAX_LENGTH}
        editable={!saving}
        style={styles.editor}
        error={error}
      />
      <Text style={styles.count}>{draft.length} / {NOTE_MAX_LENGTH} characters</Text>
      <Button label={saving ? 'Saving note…' : 'Save note'} disabled={saving || !canSave} onPress={() => { void save(); }} />
      <ResponsiveActions>
        <Button
          label="Clear note"
          variant="secondary"
          disabled={!draft || saving}
          onPress={() => { setDraft(''); setError(undefined); }}
        />
        <Button label="Cancel" variant="secondary" disabled={saving} onPress={() => { Keyboard.dismiss(); onClose(); }} />
      </ResponsiveActions>
    </View>
  );
}

export function PersonalNote({ countryCode }: { countryCode: string }) {
  const styles = useStyles();
  const entry = useAppSelector((state) => selectFavouriteEntry(state, countryCode));
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';
  const ready = useAppSelector(selectFavouritesStatus) === 'ready';
  const canEdit = useAppSelector(selectCanChangeFavourites);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);

  if (!signedIn || !ready) {
    return null;
  }

  return (
    <View style={styles.card}>
        <GlassLayer />
      <Text accessibilityRole="header" style={styles.title}>Personal note</Text>
      {entry ? (
        editing ? (
          <NoteEditor countryCode={countryCode} note={entry.note ?? ''} onClose={(done) => { setSaved(Boolean(done)); setEditing(false); }} />
        ) : (
          <>
            {saved ? <Text accessibilityLiveRegion="polite" role="status" style={styles.title}>{entry.note ? 'Note saved' : 'Note cleared'}</Text> : null}
            <Text style={styles.body}>{entry.note || 'Add a note about this country.'}</Text>
            <Button label={entry.note ? 'Edit note' : 'Add note'} disabled={!canEdit} onPress={() => { setSaved(false); setEditing(true); }} />
          </>
        )
      ) : (
        <Text style={styles.body}>Save this country to favourites to add a note.</Text>
      )}
    </View>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  card: { overflow: 'hidden',
    gap: lightTheme.spacing.md,
    padding: lightTheme.spacing.lg,
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
    borderRadius: lightTheme.radii.md,
    backgroundColor: 'transparent',
  },
  title: { ...lightTheme.typography.cardTitle, color: lightTheme.colors.primary },
  body: { ...lightTheme.typography.body, color: lightTheme.colors.text },
  section: { gap: lightTheme.spacing.sm },
  editor: { minHeight: 120, textAlignVertical: 'top' },
  count: { ...lightTheme.typography.label, color: lightTheme.colors.muted },
}));
