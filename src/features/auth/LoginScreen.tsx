import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch } from '../../app/hooks';
import { openPreview } from '../../app/store';
import type { AuthStackParamList } from '../../navigation/types';
import { Button } from '../../shared/components/Button';
import { Input } from '../../shared/components/Input';
import { Screen } from '../../shared/components/Screen';
import { lightTheme } from '../../shared/theme/lightTheme';
import { loginSchema, type LoginValues } from './schemas';

export function LoginScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  const dispatch = useAppDispatch();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const {
    control,
    handleSubmit,
    setFocus,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    defaultValues: { username: '', password: '' },
    resolver: zodResolver(loginSchema),
  });

  const submit = handleSubmit(() => {
    Keyboard.dismiss();
    setError('root.service', { message: 'Sign-in will be available once the service is connected.' });
  });
  const toggleLabel = passwordVisible ? 'Hide password' : 'Show password';

  return (
    <Screen style={styles.screen}>
      <ScrollView
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        contentContainerStyle={styles.scrollContent}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={styles.brand}>
            <View style={styles.brandIcon}>
              <Feather name="compass" size={28} color={lightTheme.colors.primary} accessible={false} />
            </View>
            <Text accessibilityRole="header" style={styles.title}>TerraTrail</Text>
            <Text style={styles.description}>Sign in to discover countries and keep a travel journal.</Text>
          </View>

          <View style={styles.form}>
            <Controller
              control={control}
              name="username"
              render={({ field, fieldState }) => (
                <Input
                  ref={field.ref}
                  label="Username"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  editable={!isSubmitting}
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => setFocus('password')}
                />
              )}
            />
            <View>
              <Controller
                control={control}
                name="password"
                render={({ field, fieldState }) => (
                  <Input
                    ref={field.ref}
                    label="Password"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="current-password"
                    secureTextEntry={!passwordVisible}
                    editable={!isSubmitting}
                    returnKeyType="go"
                    onSubmitEditing={() => { void submit(); }}
                  />
                )}
              />
              <Pressable
                accessibilityLabel={toggleLabel}
                accessibilityRole="button"
                onPress={() => setPasswordVisible((visible) => !visible)}
                style={styles.visibilityToggle}
              >
                <Feather
                  name={passwordVisible ? 'eye-off' : 'eye'}
                  color={lightTheme.colors.accent}
                  size={18}
                  accessible={false}
                />
                <Text style={styles.linkText}>{toggleLabel}</Text>
              </Pressable>
            </View>
            {errors.root?.service?.message ? (
              <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.description}>
                {errors.root.service.message}
              </Text>
            ) : null}
            <Button
              label={isSubmitting ? 'Signing in…' : 'Sign in'}
              disabled={isSubmitting}
              onPress={() => { void submit(); }}
            />
          </View>

          <View style={styles.demo}>
            <Text style={styles.demoTitle}>DummyJSON demo account</Text>
            <Text style={styles.description}>Username emilys</Text>
            <Text style={styles.description}>Password emilyspass</Text>
          </View>

          <Pressable
            accessibilityRole="link"
            onPress={() => navigation.navigate('Register')}
            style={styles.secondaryAction}
          >
            <Text style={styles.linkText}>Create an account</Text>
          </Pressable>
          {__DEV__ ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => dispatch(openPreview())}
              style={styles.secondaryAction}
            >
              <Text style={styles.linkText}>Preview main tabs</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    padding: 0,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: lightTheme.spacing.xl,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  brand: {
    gap: lightTheme.spacing.sm,
    marginBottom: lightTheme.spacing.xl,
  },
  brandIcon: {
    alignSelf: 'flex-start',
    padding: lightTheme.spacing.md,
    borderRadius: lightTheme.radii.md,
    backgroundColor: lightTheme.colors.border,
  },
  title: {
    ...lightTheme.typography.heading,
    color: lightTheme.colors.primary,
  },
  description: {
    ...lightTheme.typography.body,
    color: lightTheme.colors.muted,
  },
  form: {
    gap: lightTheme.spacing.md,
  },
  visibilityToggle: {
    minHeight: 48,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: lightTheme.spacing.sm,
  },
  linkText: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.accent,
    textDecorationLine: 'underline',
  },
  demo: {
    marginTop: lightTheme.spacing.xl,
    padding: lightTheme.spacing.lg,
    backgroundColor: lightTheme.colors.surface,
    borderRadius: lightTheme.radii.sm,
  },
  demoTitle: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.text,
    marginBottom: lightTheme.spacing.xs,
  },
  secondaryAction: {
    minHeight: 48,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: lightTheme.spacing.md,
  },
});
