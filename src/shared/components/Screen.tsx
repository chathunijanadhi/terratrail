import { StyleSheet } from 'react-native';
import { SafeAreaView, type SafeAreaViewProps } from 'react-native-safe-area-context';

import { lightTheme } from '../theme/lightTheme';

export function Screen({ style, ...props }: SafeAreaViewProps) {
  return <SafeAreaView {...props} style={[styles.screen, style]} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: lightTheme.colors.background,
    padding: lightTheme.spacing.xl,
  },
});
