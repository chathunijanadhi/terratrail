import { Pressable, StyleSheet, Text } from 'react-native';

import { lightTheme } from '../theme/lightTheme';

export function FilterChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip, selected && styles.selected,
        pressed && (selected ? styles.selectedPressed : styles.pressed),
      ]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: lightTheme.sizes.touchTarget,
    minWidth: lightTheme.sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: lightTheme.spacing.md,
    paddingVertical: lightTheme.spacing.sm,
    borderRadius: lightTheme.radii.sm,
    borderWidth: 1,
    borderColor: lightTheme.colors.controlBorder,
    backgroundColor: lightTheme.colors.surface,
  },
  selected: { borderColor: lightTheme.colors.primary, backgroundColor: lightTheme.colors.primary },
  selectedPressed: { backgroundColor: lightTheme.interaction.pressedPrimary },
  pressed: { backgroundColor: lightTheme.interaction.pressedSurface },
  label: { ...lightTheme.typography.label, color: lightTheme.colors.primary },
  selectedLabel: { color: lightTheme.colors.surface },
});
