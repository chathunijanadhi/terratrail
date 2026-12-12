import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { themedStyles, useAppearance } from '../theme/Appearance';

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
  icon?: ComponentProps<typeof Feather>['name'];
  variant?: 'primary' | 'secondary';
};

export function Button({ label, onPress, disabled = false, busy = false, icon, variant = 'primary' }: ButtonProps) {
  const styles = useStyles();
  const { theme } = useAppearance();
  const inactive = disabled || busy;
  const foreground = inactive ? theme.interaction.disabledText : variant === 'secondary' ? theme.colors.primary : theme.colors.surface;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={inactive ? undefined : onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondary,
        pressed && (variant === 'secondary' ? styles.secondaryPressed : styles.pressed),
        inactive && styles.disabled,
      ]}
    >
      {busy ? <ActivityIndicator color={foreground} accessible={false} /> : icon ? (
        <Feather name={icon} color={foreground} size={theme.sizes.iconSmall} accessible={false} />
      ) : null}
      <Text style={[styles.label, { color: foreground }]}>{label}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  button: {
    minWidth: lightTheme.sizes.touchTarget,
    minHeight: lightTheme.sizes.touchTarget,
    maxWidth: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: lightTheme.spacing.sm,
    paddingHorizontal: lightTheme.spacing.lg,
    paddingVertical: lightTheme.spacing.sm,
    borderRadius: lightTheme.radii.md,
    backgroundColor: lightTheme.colors.primary,
    borderWidth: 1,
    borderColor: lightTheme.colors.primary,
  },
  pressed: {
    backgroundColor: lightTheme.interaction.pressedPrimary,
  },
  secondary: {
    backgroundColor: lightTheme.colors.surface,
    borderColor: lightTheme.colors.controlBorder,
  },
  secondaryPressed: { backgroundColor: lightTheme.interaction.pressedSurface },
  disabled: {
    backgroundColor: lightTheme.interaction.disabledSurface,
    borderColor: lightTheme.colors.border,
  },
  label: {
    ...lightTheme.typography.label,
    textAlign: 'center',
    flexShrink: 1,
  },
}));
