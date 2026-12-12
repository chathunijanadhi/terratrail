import { useWindowDimensions } from 'react-native';

import { lightTheme } from './lightTheme';

export function useScreenGutter() {
  const { width, fontScale } = useWindowDimensions();
  return width < 360 || fontScale >= 1.5 ? lightTheme.spacing.md : lightTheme.spacing.lg;
}
