import Feather from '@expo/vector-icons/Feather';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { lightTheme } from '../../shared/theme/lightTheme';
import { FavouriteButton } from '../favourites/FavouriteButton';
import { CountryFlag } from './CountryFlag';
import type { CountrySummary } from './types';

type CountryCardProps = {
  country: CountrySummary;
  onPress: (countryCode: string) => void;
  showFavouriteAction?: boolean;
  noteSaved?: boolean;
  photoSaved?: boolean;
};

export const CountryCard = memo(function CountryCard({ country, onPress, showFavouriteAction, noteSaved, photoSaved }: CountryCardProps) {
  const { code, name, capital, region, flagUrl } = country;
  const details = [capital, region].filter(Boolean).join(' · ');
  const journalStatus = [noteSaved && 'Note saved', photoSaved && 'Photo saved'].filter(Boolean).join(', ');
  const label = [name, capital && `Capital: ${capital}`, region && `Region: ${region}`, journalStatus]
    .filter(Boolean)
    .join(', ');

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Opens country details"
        onPress={() => onPress(code)}
        style={({ pressed }) => [styles.openArea, pressed && styles.pressed]}
      >
        <CountryFlag uri={flagUrl} />
        <View style={styles.text}>
          <Text style={styles.name}>{name}</Text>
          {details ? <Text style={styles.details}>{details}</Text> : null}
          {journalStatus ? <Text style={styles.note}>{journalStatus}</Text> : null}
        </View>
        <Feather name="chevron-right" size={20} color={lightTheme.colors.accent} accessible={false} />
      </Pressable>
      {showFavouriteAction ? <FavouriteButton country={country} compact /> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
    borderRadius: lightTheme.radii.md,
    backgroundColor: lightTheme.colors.surface,
    overflow: 'hidden',
  },
  openArea: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: lightTheme.spacing.md,
    minHeight: 72,
    padding: lightTheme.spacing.md,
  },
  pressed: {
    backgroundColor: lightTheme.colors.background,
  },
  text: {
    flex: 1,
    minWidth: 0,
    gap: lightTheme.spacing.xs,
  },
  name: {
    ...lightTheme.typography.body,
    fontWeight: lightTheme.typography.label.fontWeight,
    color: lightTheme.colors.primary,
  },
  details: {
    fontSize: lightTheme.typography.label.fontSize,
    lineHeight: lightTheme.typography.label.lineHeight,
    color: lightTheme.colors.muted,
  },
  note: { ...lightTheme.typography.label, color: lightTheme.colors.accent },
});
