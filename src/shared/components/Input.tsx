import { useState, type ComponentPropsWithRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { lightTheme } from '../theme/lightTheme';

type InputProps = ComponentPropsWithRef<typeof TextInput> & {
  label: string;
  error?: string;
};

export function Input({
  label,
  error,
  editable = true,
  readOnly,
  accessibilityLabel = label,
  accessibilityHint,
  accessibilityState,
  placeholderTextColor = lightTheme.colors.muted,
  onFocus,
  onBlur,
  style,
  ...inputProps
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const isEditable = readOnly === undefined ? editable : !readOnly;
  const hint = error ? [error, accessibilityHint].filter(Boolean).join(' ') : accessibilityHint;

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={hint}
        accessibilityState={{ ...accessibilityState, disabled: !isEditable }}
        editable={isEditable}
        placeholderTextColor={placeholderTextColor}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          style,
          !isEditable && styles.disabled,
          focused && isEditable && styles.focused,
          error ? styles.invalid : undefined,
        ]}
      />
      <View accessibilityLiveRegion="polite">
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.text,
    marginBottom: lightTheme.spacing.xs,
  },
  input: {
    ...lightTheme.typography.body,
    minHeight: 48,
    paddingHorizontal: lightTheme.spacing.md,
    paddingVertical: lightTheme.spacing.sm,
    borderWidth: 1,
    borderColor: lightTheme.colors.muted,
    borderRadius: lightTheme.radii.sm,
    backgroundColor: lightTheme.colors.surface,
    color: lightTheme.colors.text,
  },
  focused: {
    borderColor: lightTheme.colors.accent,
  },
  disabled: {
    backgroundColor: lightTheme.colors.background,
    color: lightTheme.colors.muted,
  },
  invalid: {
    borderColor: lightTheme.colors.error,
  },
  error: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.error,
    marginTop: lightTheme.spacing.xs,
  },
});
