import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, Pressable, StyleSheet, Text, View, type TextInputProps } from 'react-native';

import type { AuthStackParamList } from '../../navigation/types';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/Input';
import { lightTheme } from '../../shared/theme/lightTheme';
import { AuthFormLayout } from './AuthFormLayout';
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
  const {
    control,
    handleSubmit,
    setError,
    setFocus,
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

  const submit = handleSubmit(() => {
    Keyboard.dismiss();
    setError('root.service', { message: 'Registration will be available once the service is connected.' });
  });

  return (
    <AuthFormLayout edges={['left', 'right', 'bottom']}>
      <View style={styles.content}>
        <Text accessibilityRole="header" style={styles.title}>Create an account</Text>
        <Text style={styles.description}>
          DummyJSON simulates registration without creating a sign-in account.
          Use the demo account shown on the Login screen.
        </Text>
        {fields.map(({ name, label, hint, ...inputOptions }, index) => {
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

const styles = StyleSheet.create({
  content: { gap: lightTheme.spacing.md },
  title: {
    ...lightTheme.typography.heading,
    color: lightTheme.colors.primary,
  },
  description: {
    ...lightTheme.typography.body,
    color: lightTheme.colors.muted,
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
});
