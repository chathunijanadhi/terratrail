import type { ComponentProps, ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Screen } from '../../shared/components/Screen';
import { useScreenGutter } from '../../shared/theme/useScreenGutter';

type AuthFormLayoutProps = {
  children: ReactNode;
  centered?: boolean;
  edges?: ComponentProps<typeof Screen>['edges'];
};

export function AuthFormLayout({ children, centered, edges }: AuthFormLayoutProps) {
  const gutter = useScreenGutter();
  const { height, fontScale } = useWindowDimensions();
  return (
    <Screen edges={edges} style={styles.screen}>
      <ScrollView
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        contentContainerStyle={[styles.scrollContent, { padding: gutter }, centered && height / Math.max(1, fontScale) >= 740 && styles.centered]}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 0 },
  scrollContent: {
    flexGrow: 1,
  },
  centered: { justifyContent: 'center' },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
});
