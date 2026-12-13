import { randomUUID } from 'expo-crypto';
import { useAppDispatch } from '../../app/hooks';
import { sessionRestored } from './authSlice';
import { saveRegistration, SessionStorageError } from './sessionStorage';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Keyboard, Pressable, StyleSheet, Text, View, type TextInputProps } from 'react-native';

import type { AuthStackParamList } from '../../navigation/types';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/Input';
import { IconButton } from '../../shared/components/IconButton';
import { themedStyles } from '../../shared/theme/Appearance';
import { travelPhotos } from '../../shared/travelPhotography';
import { AuthFormLayout } from './AuthFormLayout';
import { AuthServiceError, register } from './authService';
import { registerSchema, type RegisterValues } from './schemas';

type RegistrationField = Pick<TextInputProps, 'autoComplete' | 'autoCapitalize' | 'keyboardType' | 'secureTextEntry'> & {
  name: keyof RegisterValues;
  label: string;
  hint?: string;
};

const fields: readonly RegistrationField[] = [
  { name: 'firstName', label: 'First name', autoComplete: 'given-name', autoCapitalize: 'words' },
  { name: 'lastName', label: 'Last name', autoComplete: 'family-name', autoCapitalize: 'words' },
  { name: 'username', label: 'Username', autoComplete: 'username-new', hint: '3–30 letters, numbers, or underscores.' },
  { name: 'email', label: 'Email', autoComplete: 'email', keyboardType: 'email-address' },
  { name: 'password', label: 'Password', autoComplete: 'new-password', secureTextEntry: true, hint: 'At least 8 characters.' },
  { name: 'confirmPassword', label: 'Confirm password', autoComplete: 'new-password', secureTextEntry: true },
];

export function RegisterScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Register'>) {
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const submissionPending = useRef(false);
  const [visible, setVisible] = useState({password: false, confirmPassword: false});
  const {
    control,
    handleSubmit,
    reset,
    setError,
    setFocus,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    resolver: zodResolver(registerSchema),
  });
  const [firstName, lastName, username] = useWatch({ control, name: ['firstName', 'lastName', 'username'] });
  const clean = (name: string) => name.normalize('NFD').replace(/[^a-z0-9]/gi, '').toLowerCase();
  const first = clean(firstName).slice(0, 20);
  const last = clean(lastName).slice(0, 8);
  const suggestions = first
    ? [last && first.length + last.length >= 2 ? `${first}_${last}` : `${first}_atlas`,
       last && last.length >= 2 ? `${first[0]}${last}` : `${first}_trails`]
    : [];

  async function submit() {
    if (submissionPending.current) {
      return;
    }

    submissionPending.current = true;
    try {
      await handleSubmit(async (values) => {
        Keyboard.dismiss();
        await register(values);
        if (navigation.isFocused()) {
          const {username, email, firstName, lastName} = values;
          const id = 2 ** 48 + parseInt(randomUUID().replace(/-/g, '').slice(0, 12), 16);
          const profile = {id, username, email, firstName, lastName};
          await saveRegistration(profile);
          reset();
          dispatch(sessionRestored(profile));
        }
      })();
    } catch (error) {
      if (navigation.isFocused()) {
        const message = error instanceof AuthServiceError || error instanceof SessionStorageError
          ? error.message
          : 'Registration failed. Please try again.';
        setError('root.service', { message });
      }
    } finally {
      submissionPending.current = false;
    }
  }

  return (
    <AuthFormLayout photo={travelPhotos.dolomites} location="Lago di Braies, Italy" compactPhoto edges={['left', 'right', 'bottom']}>
      <View style={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>Start your journey.</Text>
        <Text style={styles.description}>
          Explore with a temporary travel profile. Signing out ends this profile.
        </Text>
        {fields.map(({ name, label, hint, ...inputOptions }, index) => {
          const passwordField = name === 'password' || name === 'confirmPassword' ? name : undefined;
          const passwordVisible = passwordField ? visible[passwordField] : false;
          const nextField = fields[index + 1]?.name;

          return (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field, fieldState }) => (
                <View>
                  <Input
                    {...inputOptions}
                    secureTextEntry={inputOptions.secureTextEntry && !passwordVisible}
                    accessory={passwordField ? (
                      <IconButton inline icon={passwordVisible ? 'eye-off' : 'eye'} label={`${passwordVisible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} disabled={isSubmitting} onPress={() => setVisible(current => ({...current, [passwordField]: !current[passwordField]}))} />
                    ) : undefined}
                    ref={field.ref}
                    label={label}
                    accessibilityHint={hint}
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    autoCapitalize={inputOptions.autoCapitalize ?? 'none'}
                    autoCorrect={false}
                    editable={!isSubmitting}
                    returnKeyType={nextField ? 'next' : 'go'}
                    submitBehavior={nextField ? 'submit' : 'blurAndSubmit'}
                    onSubmitEditing={() => {
                      if (nextField) {
                        setFocus(nextField);
                      } else {
                        void submit();
                      }
                    }}
                  />
                  {hint && !fieldState.error ? <Text style={styles.hint}>{hint}</Text> : null}
                  {name === 'username' && suggestions.length > 0 ? (
                    <View style={styles.suggestions}>
                      <Text style={styles.hint}>Suggested usernames</Text>
                      <View style={styles.chips}>
                        {suggestions.map((suggestion) => (
                          <Pressable
                            key={suggestion}
                            accessibilityRole="button"
                            accessibilityState={{ selected: username === suggestion }}
                            disabled={isSubmitting}
                            onPress={() => setValue('username', suggestion, { shouldDirty: true, shouldValidate: true })}
                            style={({ pressed }) => [styles.chip, (pressed || username === suggestion) && styles.chipSelected]}
                          >
                            <Text style={styles.chipLabel}>{suggestion}</Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  ) : null}
                </View>
              )}
            />
          );
        })}
        {errors.root?.service?.message ? (
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.description}>
            {errors.root.service.message}
          </Text>
        ) : null}
        <Button
          label={isSubmitting ? 'Submitting…' : 'Register'}
          disabled={isSubmitting}
          busy={isSubmitting}
          icon="arrow-right"
          onPress={() => { void submit(); }}
        />
        <Pressable
          accessibilityRole="link"
          onPress={() => navigation.goBack()}
          style={styles.backAction}
        >
          <Text style={styles.link}>Back to sign in</Text>
        </Pressable>
      </View>
    </AuthFormLayout>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  content: { gap: lightTheme.spacing.md },
  suggestions: { gap: lightTheme.spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: lightTheme.spacing.sm },
  chip: { minHeight: 48, maxWidth: '100%', justifyContent: 'center', paddingHorizontal: lightTheme.spacing.md, borderRadius: lightTheme.radii.sm, borderWidth: 1, borderColor: lightTheme.colors.controlBorder, backgroundColor: lightTheme.colors.surface },
  chipSelected: { backgroundColor: lightTheme.colors.aqua, borderColor: lightTheme.colors.accent },
  chipLabel: { ...lightTheme.typography.label, color: lightTheme.colors.accent },
  title: {
    ...lightTheme.typography.display,
    color: lightTheme.colors.primary,
  },
  description: {
    ...lightTheme.typography.body,
    color: lightTheme.colors.muted,
    backgroundColor: lightTheme.colors.aqua,
    borderRadius: lightTheme.radii.md,
    padding: lightTheme.spacing.md,
  },
  hint: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.muted,
    marginTop: lightTheme.spacing.xs,
  },
  backAction: {
    minHeight: 48,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: lightTheme.spacing.md,
  },
  link: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.accent,
    textDecorationLine: 'underline',
  },
}));
