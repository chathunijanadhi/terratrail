import type { ComponentProps, ReactNode } from 'react';
import { Image } from 'expo-image';
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Screen } from '../../shared/components/Screen';
import { lightTheme } from '../../shared/theme/lightTheme';
import { useScreenGutter } from '../../shared/theme/useScreenGutter';

type AuthFormLayoutProps = {
  children: ReactNode;
  photo: { source: number; description: string };
  compactPhoto?: boolean;
  photoContent?: ReactNode;
  edges?: ComponentProps<typeof Screen>['edges'];
};

export function AuthFormLayout({ children, photo, compactPhoto = false, photoContent, edges }: AuthFormLayoutProps) {
  const gutter = useScreenGutter();
  const { height } = useWindowDimensions();
  const photoHeight = compactPhoto
    ? Math.min(245, Math.max(170, Math.round(height * 0.29)))
    : Math.min(380, Math.max(220, Math.round(height * 0.42)));
  return (
    <Screen edges={edges} style={styles.screen}>
      <ScrollView
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        contentContainerStyle={styles.scrollContent}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={[styles.hero, { height: photoHeight }]}>
            <Image source={photo.source} style={StyleSheet.absoluteFill} contentFit="cover" accessible accessibilityLabel={photo.description} />
            {photoContent ? <View style={styles.photoContent}>{photoContent}</View> : null}
          </View>
          <View style={[styles.panel, { padding: gutter }]}>{children}</View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 0 },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  hero: { backgroundColor: lightTheme.colors.primary, overflow: 'hidden' },
  photoContent: { alignSelf: 'flex-start', padding: lightTheme.spacing.lg, zIndex: 1 },
  panel: {
    zIndex: 2,
    marginTop: -lightTheme.spacing.md,
    borderTopLeftRadius: lightTheme.radii.lg,
    borderTopRightRadius: lightTheme.radii.lg,
    backgroundColor: lightTheme.colors.background,
  },
});
