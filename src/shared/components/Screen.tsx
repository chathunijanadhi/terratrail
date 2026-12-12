import { StyleSheet } from 'react-native';
import { SafeAreaView, type SafeAreaViewProps } from 'react-native-safe-area-context';

import { lightTheme } from '../theme/lightTheme';
import { useScreenGutter } from '../theme/useScreenGutter';

export function Screen({ style, ...props }: SafeAreaViewProps) {
  const gutter = useScreenGutter();
  return <SafeAreaView {...props} style={[styles.screen, { padding: gutter }, style]} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: lightTheme.colors.background,
    backgroundImage: lightTheme.gradients.canvas,
  },
});
