import { StyleSheet, View } from 'react-native';
import { SafeAreaView, type SafeAreaViewProps } from 'react-native-safe-area-context';

import { themedStyles } from '../theme/Appearance';
import { useScreenGutter } from '../theme/useScreenGutter';

export function Screen({ style, children, ...props }: SafeAreaViewProps) {
  const styles = useStyles();
  const gutter = useScreenGutter();
  return <SafeAreaView {...props} style={[styles.screen, { padding: gutter }, style]}>
    <View pointerEvents="none" accessible={false} style={styles.atmosphere}>
      <View style={styles.glow} />
    </View>
    {children}
  </SafeAreaView>;
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  atmosphere: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  glow: { position: 'absolute', top: -160, right: -100, width: 370, height: 370, borderRadius: 185,
    backgroundColor: lightTheme.colors.aqua, opacity: 0.42 },
  screen: {
    flex: 1,
    backgroundColor: lightTheme.colors.background,
    backgroundImage: lightTheme.gradients.canvas,
  },
}));
