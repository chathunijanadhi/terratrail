import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { themedStyles, useAppearance } from '../theme/Appearance';

type IconButtonProps = {
  icon: ComponentProps<typeof Feather>['name'];
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
  inline?: boolean;
  checkedIndicator?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function IconButton({ icon, label, onPress, selected, disabled = false, inline = false, checkedIndicator, style }: IconButtonProps) {
  const styles = useStyles();
  const {theme: lightTheme} = useAppearance();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button, inline && styles.inline, style, selected && styles.selected,
        pressed && styles.pressed, disabled && styles.disabled,
      ]}
    >
      <Feather
        name={icon}
        size={lightTheme.sizes.icon}
        color={disabled ? lightTheme.interaction.disabledText : lightTheme.colors.primary}
        accessible={false}
      />
      {checkedIndicator ? <Feather name="check" size={12} color={lightTheme.colors.primary} style={styles.indicator} accessible={false} /> : null}
    </Pressable>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  button: {
    minWidth: lightTheme.sizes.touchTarget,
    minHeight: lightTheme.sizes.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: lightTheme.radii.sm,
    borderWidth: 1,
    borderColor: lightTheme.colors.controlBorder,
    backgroundColor: lightTheme.colors.surface,
  },
  selected: { borderColor: lightTheme.colors.accent, backgroundColor: lightTheme.colors.aqua },
  inline: { borderWidth: 0, backgroundColor: 'transparent' },
  pressed: { backgroundColor: lightTheme.interaction.pressedSurface },
  disabled: { borderColor: lightTheme.colors.border, backgroundColor: lightTheme.interaction.disabledSurface },
  indicator: { position: 'absolute', end: 3, top: 3 },
}));
