import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { lightTheme } from '../../shared/theme/lightTheme';
import type { CountrySummary } from './types';

type CountryCardProps = {
  country: CountrySummary;
  onPress: (countryCode: string) => void;
};

function CountryFlag({ uri }: { uri: string | null }) {
  const [failed, setFailed] = useState(false);

  return (
    <View style={styles.flagFrame} accessible={false}>
      {uri && !failed ? (
        <Image
          testID="country-flag-image"
          source={{ uri }}
          style={styles.flagImage}
          contentFit="contain"
          cachePolicy="memory-disk"
          accessible={false}
          onError={() => setFailed(true)}
        />
      ) : (
        <Feather
          testID="country-flag-fallback"
          name="flag"
          size={20}
          color={lightTheme.colors.muted}
          accessible={false}
        />
      )}
    </View>
  );
}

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
      <CountryFlag key={flagUrl ?? ''} uri={flagUrl} />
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
  flagFrame: {
    width: 48,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: lightTheme.radii.sm,
    backgroundColor: lightTheme.colors.background,
    overflow: 'hidden',
  },
  flagImage: { width: '100%', height: '100%' },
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
