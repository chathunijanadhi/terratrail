import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { lightTheme } from '../../shared/theme/lightTheme';
import { selectAuthStatus } from '../auth/authSlice';
import type { CountrySummary } from '../countries/types';
import { selectCanChangeFavourites, selectIsFavourite } from './favouritesSlice';
import { toggleFavourite } from './favouritesSync';

export function FavouriteButton({ country, compact = false }: { country: CountrySummary; compact?: boolean }) {
  const dispatch = useAppDispatch();
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';
  const selected = useAppSelector((state) => selectIsFavourite(state, country.code));
  const disabled = !useAppSelector(selectCanChangeFavourites);

  if (!signedIn) {
    return null;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={selected ? `Remove ${country.name} from favourites` : `Save ${country.name} to favourites`}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={() => { void dispatch(toggleFavourite(country)); }}
      style={({ pressed }) => [
        styles.button, compact && styles.compact, (selected || pressed) && styles.selected,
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

const styles = StyleSheet.create({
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
  selected: { backgroundColor: lightTheme.colors.border },
  disabled: { opacity: 0.55 },
  label: { ...lightTheme.typography.label, color: lightTheme.colors.primary, flexShrink: 1 },
});
