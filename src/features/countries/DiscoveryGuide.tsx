import Feather from '@expo/vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '../../shared/components/Button';
import { ResponsiveActions } from '../../shared/components/ResponsiveActions';
import { themedStyles, useAppearance } from '../../shared/theme/Appearance';

const steps = [
  { title: 'Find a country', description: 'Search by country, capital, or country code. Use region filters to narrow the list.' },
  { title: 'Save a destination', description: 'Tap a bookmark on a country card to add it to Favourites.' },
  { title: 'Keep a travel journal', description: 'Open a saved country to add your notes and, on mobile, a travel photo.' },
] as const;

export function DiscoveryGuide({ onSearch, onOpenFavourites, ownerId }: { ownerId?: number; onSearch: () => void; onOpenFavourites: () => void }) {
  const styles = useStyles();
  const {theme: lightTheme} = useAppearance();
  const [step, setStep] = useState<number | null>(null);
  const interacted = useRef(false);
  const guideKey = 'terratrail.guide.v1.' + ownerId;
  useEffect(() => {
    if (ownerId == null) return;
    let active = true;
    void AsyncStorage.getItem(guideKey).then(value => {
      if (active && !interacted.current && !value) setStep(0);
    }).catch(() => {});
    return () => { active = false; };
  }, [guideKey, ownerId]);
  const guide = step === null ? undefined : steps[step];

  if (step === null || !guide) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quick guide"
        accessibilityState={{ expanded: false }}
        onPress={() => { interacted.current = true; setStep(0); }}
        style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
      >
        <Feather name="help-circle" size={lightTheme.sizes.icon} color={lightTheme.colors.accent} accessible={false} />
        <Text style={styles.link}>Quick guide</Text>
      </Pressable>
    );
  }

  function close() {
    interacted.current = true;
    if (ownerId != null) void AsyncStorage.setItem(guideKey, 'seen').catch(() => {});
    setStep(null);
  }

  return (
    <View style={styles.panel}>
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <Text style={styles.link}>Quick guide · {step + 1} of {steps.length}</Text>
        <Text accessibilityRole="header" style={styles.title}>{guide.title}</Text>
        <Text style={styles.description}>{guide.description}</Text>
      </View>
      <ResponsiveActions>
        {step < steps.length - 1 ? (
          <Button label="Next tip" onPress={() => setStep(step + 1)} />
        ) : (
          <Button label="Open Favourites" onPress={() => { close(); onOpenFavourites(); }} />
        )}
        {step === 0 ? <Button label="Search now" variant="secondary" onPress={() => { close(); onSearch(); }} /> : null}
        <Button label={step === steps.length - 1 ? 'Done' : 'Skip guide'} variant="secondary" onPress={close} />
      </ResponsiveActions>
    </View>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    minHeight: lightTheme.sizes.touchTarget,
    gap: lightTheme.spacing.sm,
    paddingHorizontal: lightTheme.spacing.md,
    borderRadius: lightTheme.radii.sm,
  },
  pressed: { backgroundColor: lightTheme.interaction.pressedSurface },
  panel: {
    gap: lightTheme.spacing.md,
    padding: lightTheme.spacing.lg,
    borderRadius: lightTheme.radii.md,
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
    backgroundColor: lightTheme.colors.aqua,
  },
  copy: { gap: lightTheme.spacing.xs },
  link: { ...lightTheme.typography.label, color: lightTheme.colors.accent },
  title: { ...lightTheme.typography.heading, color: lightTheme.colors.primary },
  description: { ...lightTheme.typography.body, color: lightTheme.colors.text },
}));
