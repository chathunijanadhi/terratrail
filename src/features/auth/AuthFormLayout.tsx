import type { ComponentProps, ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';

import { Screen } from '../../shared/components/Screen';
import { lightTheme } from '../../shared/theme/lightTheme';

type AuthFormLayoutProps = {
  children: ReactNode;
  centered?: boolean;
  edges?: ComponentProps<typeof Screen>['edges'];
};

export function AuthFormLayout({ children, centered, edges }: AuthFormLayoutProps) {
  return (
    <Screen edges={edges} style={styles.screen}>
      <ScrollView
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        contentContainerStyle={[styles.scrollContent, centered && styles.centered]}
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
    padding: lightTheme.spacing.xl,
  },
  centered: { justifyContent: 'center' },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
});
