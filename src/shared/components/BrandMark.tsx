import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { lightTheme } from '../theme/lightTheme';

const icon = require('../../../assets/icon.png');

export function BrandMark() {
  return <Image source={icon} style={styles.mark} contentFit="contain" accessible={false} />;
}

const styles = StyleSheet.create({
  mark: { width: 42, height: 42, borderRadius: lightTheme.radii.sm, flexShrink: 0 },
});
