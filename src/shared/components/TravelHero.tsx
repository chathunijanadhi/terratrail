import { Image } from 'expo-image';
import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { themedStyles } from '../theme/Appearance';

const landscape = require('../../../assets/coastal-hero.jpg');

export function TravelHero({ children, compact = false }: PropsWithChildren<{ compact?: boolean }>) {
  const styles = useStyles();
  return (
    <View style={[styles.hero, compact && styles.compact]}>
      <Image source={landscape} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
      <View style={styles.shade} pointerEvents="none" />
      {children ? <View style={styles.content}>{children}</View> : null}
    </View>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  hero: {
    borderRadius: lightTheme.radii.lg,
    overflow: 'hidden',
    backgroundColor: lightTheme.colors.primary,
    padding: lightTheme.spacing.xl,
    minHeight: 144,
    justifyContent: 'flex-end',
    gap: lightTheme.spacing.sm,
  },
  compact: { minHeight: 112, padding: lightTheme.spacing.lg },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(16,24,52,0.66)' },
  content: { position: 'relative', zIndex: 1, gap: lightTheme.spacing.xs },
}));
