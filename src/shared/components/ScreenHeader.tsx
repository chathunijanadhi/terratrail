import { StyleSheet, Text } from 'react-native';

import { themedStyles } from '../theme/Appearance';

export function ScreenHeader({ title, level = 'screen' }: { title: string; level?: 'screen' | 'section' }) {
  const styles = useStyles();
  return <Text accessibilityRole="header" style={level === 'screen' ? styles.screen : styles.section}>{title}</Text>;
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  screen: { ...lightTheme.typography.display, color: lightTheme.colors.primary },
  section: { ...lightTheme.typography.heading, color: lightTheme.colors.primary },
}));
