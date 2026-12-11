import { Pressable, StyleSheet, Text } from 'react-native';

import { lightTheme } from '../theme/lightTheme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
};

export function Button({ label, onPress, disabled = false, variant = 'primary' }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, variant === 'secondary' && styles.secondaryLabel, disabled && styles.disabledLabel]}>{label}</Text>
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
    opacity: 0.78,
  },
  secondary: {
    backgroundColor: lightTheme.colors.aqua,
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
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
  secondaryLabel: { color: lightTheme.colors.primary },
});
