import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { lightTheme } from '../../shared/theme/lightTheme';
import { CountryFlag } from './CountryFlag';
import type { CountrySummary } from './types';

type CountryCardProps = {
  country: CountrySummary;
  onPress: (countryCode: string) => void;
};

export function CountryCard({ country, onPress }: CountryCardProps) {
  const { code, name, capital, region, flagUrl } = country;
  const details = [capital, region].filter(Boolean).join(' · ');
  const label = [name, capital && `Capital: ${capital}`, region && `Region: ${region}`]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Opens country details"
      onPress={() => onPress(code)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <CountryFlag uri={flagUrl} />
      <View style={styles.text}>
        <Text style={styles.name}>{name}</Text>
        {details ? <Text style={styles.details}>{details}</Text> : null}
      </View>
      <Feather name="chevron-right" size={20} color={lightTheme.colors.accent} accessible={false} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: lightTheme.spacing.md,
    minHeight: 72,
    padding: lightTheme.spacing.md,
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
    borderRadius: lightTheme.radii.md,
    backgroundColor: lightTheme.colors.surface,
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
});
