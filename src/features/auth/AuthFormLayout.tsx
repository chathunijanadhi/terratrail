import { GlassLayer } from '../../shared/components/GlassLayer';
import type { ComponentProps, ReactNode } from 'react';
import { Image } from 'expo-image';
import { useState, useEffect } from 'react';
import { Keyboard, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Screen } from '../../shared/components/Screen';
import { themedStyles } from '../../shared/theme/Appearance';
import { useScreenGutter } from '../../shared/theme/useScreenGutter';

type AuthFormLayoutProps = {
  children: ReactNode;
  photo: { source: number; description: string };
  location: string;
  compactPhoto?: boolean;
  photoContent?: ReactNode;
  edges?: ComponentProps<typeof Screen>['edges'];
};

export function AuthFormLayout({ children, photo, location, compactPhoto = false, photoContent, edges }: AuthFormLayoutProps) {
  const styles = useStyles();
  const gutter = useScreenGutter();
  const { height, width, fontScale } = useWindowDimensions();
  const wide = width >= 800 && fontScale < 1.5;
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  const photoHeight = compactPhoto
    ? Math.min(265, Math.max(174, Math.round(height * 0.26)))
    : Math.min(400, Math.max(220, Math.round(height * 0.38)));
  return (
    <Screen edges={edges} style={styles.screen}>
      <ScrollView
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        contentContainerStyle={styles.scrollContent}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.content, wide && styles.split]}>
          <View style={[styles.hero, wide ? styles.sidePhoto : { height: keyboardOpen ? 80 : photoHeight }]}>
            <Image source={photo.source} style={StyleSheet.absoluteFill} contentFit="cover" accessible accessibilityLabel={photo.description} />
            <View pointerEvents="none" style={styles.scrim} />
            <View style={[styles.photoContent, wide && styles.sideCaption]}>
              {photoContent}
              {!keyboardOpen || wide ? <Text style={styles.location}>{location}</Text> : null}
            </View>
          </View>
          <View style={[styles.panel, wide && styles.sidePanel, { padding: wide ? 36 : Math.max(18, gutter) }]}><GlassLayer />{children}</View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  screen: { padding: 0 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 540,
    flexGrow: 1,
    alignSelf: 'center',
  },
  split: { flexGrow: 0, flexDirection: 'row', maxWidth: 980, padding: 24, alignItems: 'stretch' },
  sidePhoto: { flex: 1.1, minHeight: 530, borderRadius: 28 },
  sidePanel: { flex: 1, marginHorizontal: 0, marginTop: 18, marginBottom: 18, marginStart: -18 },
  scrim: { ...StyleSheet.absoluteFill, backgroundImage: 'linear-gradient(180deg, rgba(9,34,33,0.24) 0%, transparent 40%, rgba(9,34,33,0.72) 100%)' },
  hero: { borderBottomLeftRadius: 28, borderBottomRightRadius: 28, backgroundColor: lightTheme.colors.primary, overflow: 'hidden' },
  photoContent: { flex: 1, alignItems: 'flex-start', justifyContent: 'space-between', padding: lightTheme.spacing.lg, paddingBottom: 48 },
  sideCaption: { paddingBottom: lightTheme.spacing.lg, paddingEnd: 36 },
  location: {
    ...lightTheme.typography.label, color: '#FFFFFF', backgroundColor: 'rgba(12, 44, 48, 0.90)',
    borderRadius: lightTheme.radii.sm, marginTop: 'auto', paddingHorizontal: lightTheme.spacing.md, paddingVertical: lightTheme.spacing.xs,
  },
  panel: {
    zIndex: 2,
    overflow: 'hidden',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: -32,
    flexGrow: 1,
    marginBottom: 12,
    borderRadius: lightTheme.radii.lg,
    borderColor: lightTheme.colors.border,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: 'transparent',
  },
}));
