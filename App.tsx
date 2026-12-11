import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { lightTheme } from './src/shared/theme/lightTheme';

export default function App() {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        TerraTrail
      </Text>
      <Text style={styles.subtitle}>Project setup screen</Text>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: lightTheme.colors.background,
    padding: lightTheme.spacing.xl,
  },
  title: {
    ...lightTheme.typography.heading,
    color: lightTheme.colors.primary,
    marginBottom: lightTheme.spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...lightTheme.typography.body,
    color: lightTheme.colors.muted,
    textAlign: 'center',
  },
});
