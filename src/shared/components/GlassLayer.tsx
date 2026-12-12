import { BlurView } from 'expo-blur';
import { StyleSheet, View } from 'react-native';
import { useAppearance } from '../theme/Appearance';

export function GlassLayer() {
  const {dark, theme} = useAppearance();
  return <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}>
    <BlurView intensity={32} tint={dark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
    <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.glassSurface }]} />
  </View>;
}
