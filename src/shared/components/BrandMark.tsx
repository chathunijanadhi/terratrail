import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { themedStyles } from '../theme/Appearance';

const icon = require('../../../assets/icon.png');

export function BrandMark() {
  const styles = useStyles();
  return <Image source={icon} style={styles.mark} contentFit="contain" accessible={false} />;
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  mark: { width: 42, height: 42, borderRadius: lightTheme.radii.sm, flexShrink: 0 },
}));
