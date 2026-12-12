import Feather from '@expo/vector-icons/Feather';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { themedStyles, useAppearance } from '../../shared/theme/Appearance';
import { selectAuthStatus } from '../auth/authSlice';
import type { CountrySummary } from '../countries/types';
import { selectCanChangeFavourites, selectFavouriteEntry } from './favouritesSlice';
import { toggleFavourite } from './favouritesSync';
import { hasJournal } from './types';

export function FavouriteButton({ country, compact = false }: { country: CountrySummary; compact?: boolean }) {
  const styles = useStyles();
  const {theme: lightTheme} = useAppearance();
  const dispatch = useAppDispatch();
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';
  const entry = useAppSelector((state) => selectFavouriteEntry(state, country.code));
  const selected = entry !== undefined;
  const disabled = !useAppSelector(selectCanChangeFavourites);

  if (!signedIn) {
    return null;
  }

  function changeFavourite() {
    if (entry && hasJournal(entry)) {
      Alert.alert(
        `Remove ${country.name}?`,
        'Removing this favourite also removes its journal entry and any saved note or photo.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: () => { void dispatch(toggleFavourite(country, entry)); } },
        ],
      );
      return;
    }
    void dispatch(toggleFavourite(country));
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={selected ? `Remove ${country.name} from favourites` : `Save ${country.name} to favourites`}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={changeFavourite}
      style={({ pressed }) => [
        styles.button, compact && styles.compact, selected && styles.selected, pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Feather
        name={selected ? 'check' : 'bookmark'}
        size={20}
        color={lightTheme.colors.accent}
        accessible={false}
      />
      {compact ? null : (
        <Text style={styles.label}>{selected ? 'Remove from favourites' : 'Save to favourites'}</Text>
      )}
    </Pressable>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  button: {
    minHeight: 48,
    minWidth: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: lightTheme.spacing.sm,
    padding: lightTheme.spacing.sm,
    borderWidth: 1,
    borderColor: lightTheme.colors.accent,
    borderRadius: lightTheme.radii.sm,
    backgroundColor: lightTheme.colors.surface,
  },
  compact: { alignSelf: 'center', marginRight: lightTheme.spacing.sm },
  selected: { backgroundColor: lightTheme.colors.aqua },
  pressed: { backgroundColor: lightTheme.interaction.pressedSurface },
  disabled: { opacity: 0.55 },
  label: { ...lightTheme.typography.label, color: lightTheme.colors.primary, flexShrink: 1 },
}));
