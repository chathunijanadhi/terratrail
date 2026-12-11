import type { PropsWithChildren } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { lightTheme } from '../theme/lightTheme';

export function ResponsiveActions({ children }: PropsWithChildren) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width / Math.max(1, fontScale) < 400;
  return <View testID="responsive-actions" style={[styles.actions, stacked ? styles.column : styles.row]}>{children}</View>;
}

const styles = StyleSheet.create({
  actions: { gap: lightTheme.spacing.sm },
  column: { flexDirection: 'column' },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
});
