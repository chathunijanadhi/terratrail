import { StyleSheet, Text } from 'react-native';

import { lightTheme } from '../theme/lightTheme';

export function ScreenHeader({ title, level = 'screen' }: { title: string; level?: 'screen' | 'section' }) {
  return <Text accessibilityRole="header" style={level === 'screen' ? styles.screen : styles.section}>{title}</Text>;
}

const styles = StyleSheet.create({
  screen: { ...lightTheme.typography.display, color: lightTheme.colors.primary },
  section: { ...lightTheme.typography.heading, color: lightTheme.colors.primary },
});
