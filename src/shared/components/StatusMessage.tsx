import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet } from 'react-native';

import { lightTheme } from '../theme/lightTheme';

export function StatusMessage({ message }: { message: string }) {
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let active = true;
    let preferenceChanged = false;
    const updateMotion = AccessibilityInfo.addEventListener('reduceMotionChanged', () => {
      preferenceChanged = true;
      opacity.stopAnimation();
      opacity.setValue(1);
    });

    void AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (!active || preferenceChanged || reduceMotion) {
        return;
      }
      opacity.setValue(0.85);
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: false }).start();
    }).catch(() => { /* Keep the feedback visible when the setting is unavailable. */ });

    return () => {
      active = false;
      updateMotion?.remove();
      opacity.stopAnimation();
      opacity.setValue(1);
    };
  }, [message, opacity]);

  return <Animated.Text accessibilityLiveRegion="polite" role="status" style={[styles.message, { opacity }]}>{message}</Animated.Text>;
}

const styles = StyleSheet.create({
  message: { ...lightTheme.typography.label, color: lightTheme.colors.primary },
});
