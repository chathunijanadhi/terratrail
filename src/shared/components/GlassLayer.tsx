import { BlurView } from 'expo-blur';
import { StyleSheet, View } from 'react-native';
import { useAppearance } from '../theme/Appearance';

export function GlassLayer() {
  const {dark, theme} = useAppearance();
  return <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}>
    <BlurView intensity={40} tint={dark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
    <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.glassSurface, backgroundImage: dark
      ? 'linear-gradient(145deg, rgba(186,244,224,0.12), transparent 46%)'
      : 'linear-gradient(145deg, rgba(255,255,255,0.82), transparent 52%)' }]} />
  </View>;
}
