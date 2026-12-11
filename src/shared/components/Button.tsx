import { Pressable, StyleSheet, Text } from 'react-native';

import { lightTheme } from '../theme/lightTheme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function Button({ label, onPress, disabled = false }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, disabled && styles.disabledLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 48,
    minHeight: 48,
    maxWidth: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: lightTheme.spacing.lg,
    paddingVertical: lightTheme.spacing.sm,
    borderRadius: lightTheme.radii.sm,
    backgroundColor: lightTheme.colors.primary,
  },
  pressed: {
    backgroundColor: lightTheme.colors.accent,
  },
  disabled: {
    backgroundColor: lightTheme.colors.border,
  },
  label: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.surface,
    textAlign: 'center',
    flexShrink: 1,
  },
  disabledLabel: {
    color: lightTheme.colors.muted,
  },
});
