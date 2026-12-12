import { useState, type ComponentPropsWithRef, type ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { themedStyles, useAppearance } from '../theme/Appearance';

type InputProps = ComponentPropsWithRef<typeof TextInput> & {
  label: string;
  error?: string;
  accessory?: ReactNode;
  leading?: ReactNode;
};

export function Input({
  label,
  error,
  accessory,
  leading,
  editable = true,
  readOnly,
  accessibilityLabel = label,
  accessibilityHint,
  accessibilityState,
  placeholderTextColor,
  onFocus,
  onBlur,
  style,
  ...inputProps
}: InputProps) {
  const styles = useStyles();
  const {theme: lightTheme} = useAppearance();
  const [focused, setFocused] = useState(false);
  const isEditable = readOnly === undefined ? editable : !readOnly;
  const hint = error ? [error, accessibilityHint].filter(Boolean).join(' ') : accessibilityHint;

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={[
        styles.field,
        !isEditable && styles.disabled,
        focused && isEditable && styles.focused,
        error && styles.invalid,
      ]}>
        {leading ? <View style={styles.leading}>{leading}</View> : null}
        <TextInput
          {...inputProps}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={hint}
          accessibilityState={{ ...accessibilityState, disabled: !isEditable }}
          editable={isEditable}
          placeholderTextColor={placeholderTextColor ?? lightTheme.colors.muted}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, leading ? styles.inputWithLeading : undefined, style, !isEditable && styles.disabledText]}
        />
        {accessory}
      </View>
      <View accessibilityLiveRegion="polite">
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </View>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  label: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.text,
    marginBottom: lightTheme.spacing.xs,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: lightTheme.colors.controlBorder,
    borderRadius: lightTheme.radii.sm,
    backgroundColor: lightTheme.colors.surface,
  },
  input: {
    ...lightTheme.typography.body,
    flex: 1,
    minWidth: 0,
    minHeight: lightTheme.sizes.touchTarget,
    paddingHorizontal: lightTheme.spacing.md,
    paddingVertical: lightTheme.spacing.sm,
    color: lightTheme.colors.text,
  },
  focused: {
    borderColor: lightTheme.colors.accent,
  },
  leading: { paddingStart: lightTheme.spacing.md },
  inputWithLeading: { paddingStart: lightTheme.spacing.sm },
  disabled: {
    backgroundColor: lightTheme.interaction.disabledSurface,
  },
  disabledText: {
    color: lightTheme.interaction.disabledText,
  },
  invalid: {
    borderColor: lightTheme.colors.error,
  },
  error: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.error,
    marginTop: lightTheme.spacing.xs,
  },
}));
