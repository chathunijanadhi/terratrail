import { Image } from 'expo-image';
import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { lightTheme } from '../theme/lightTheme';

const landscape = require('../../../assets/coastal-hero.jpg');

export function TravelHero({ children, compact = false }: PropsWithChildren<{ compact?: boolean }>) {
  return (
    <View style={[styles.hero, compact && styles.compact]}>
      <Image source={landscape} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
      <View style={styles.shade} pointerEvents="none" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: lightTheme.radii.lg,
    overflow: 'hidden',
    backgroundColor: lightTheme.colors.primary,
    padding: lightTheme.spacing.xl,
    minHeight: 228,
    justifyContent: 'flex-end',
    gap: lightTheme.spacing.sm,
  },
  compact: { minHeight: 175 },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(5,39,44,0.59)' },
});
