import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppSelector, useAppStore } from '../../app/hooks';
import { developmentPreviewEnabled } from '../../app/developmentPreview';
import { appName } from '../../shared/brand';
import { openPreview } from '../../app/store';
import type { AuthStackParamList } from '../../navigation/types';
import { Button } from '../../shared/components/Button';
import { BrandMark } from '../../shared/components/BrandMark';
import { Input } from '../../shared/components/Input';
import { TravelHero } from '../../shared/components/TravelHero';
import { lightTheme } from '../../shared/theme/lightTheme';
import { AuthFormLayout } from './AuthFormLayout';
import { AuthServiceError, login } from './authService';
import { selectAuthStatus, selectSessionExpired, signInFailed, signInStarted, signInSucceeded } from './authSlice';
import { credentialsForSignIn, demoCredentials } from './demoLogin';
import { loginSchema, type LoginValues } from './schemas';
import { saveSessionTokens, SessionStorageError } from './sessionStorage';

export function LoginScreen({ navigation, route }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  const appStore = useAppStore();
  const { dispatch } = appStore;
  const authStatus = useAppSelector(selectAuthStatus);
  const sessionExpired = useAppSelector(selectSessionExpired);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    setFocus,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    defaultValues: { username: '', password: '' },
    resolver: zodResolver(loginSchema),
  });

  const submit = handleSubmit(async (values) => {
    if (selectAuthStatus(appStore.getState()) !== 'signed-out') {
      return;
    }

    const { payload: requestId } = dispatch(signInStarted());
    navigation.setParams({ registrationComplete: undefined });
    const isCurrentRequest = () => {
      const { auth } = appStore.getState();
      return auth.status === 'signing-in' && auth.requestId === requestId;
    };

    Keyboard.dismiss();
    try {
      const { profile, tokens } = await login(credentialsForSignIn(values));
      if (!isCurrentRequest()) {
        return;
      }
      await saveSessionTokens(tokens);
      if (!isCurrentRequest()) {
        return;
      }

      reset();
      setPasswordVisible(false);
      dispatch(signInSucceeded(requestId, profile));
    } catch (error) {
      if (!isCurrentRequest()) {
        return;
      }
      dispatch(signInFailed(requestId));
      const message = error instanceof AuthServiceError || error instanceof SessionStorageError
        ? error.message
        : 'Sign-in failed. Please try again.';
      setError('root.service', { message });
    }
  });
  const busy = isSubmitting || authStatus === 'signing-in';
  const toggleLabel = passwordVisible ? 'Hide password' : 'Show password';

  return (
    <AuthFormLayout centered>
      <View style={styles.brand}>
        <TravelHero compact>
          <View style={styles.brandRow}>
            <BrandMark />
            <Text accessibilityRole="header" style={styles.title}>{appName}</Text>
          </View>
          <Text style={styles.heroDescription}>Discover countries. Keep a travel journal.</Text>
        </TravelHero>
      </View>

      {route.params?.registrationComplete ? (
        <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.notice}>
          Simulated registration complete. Sign in with the DummyJSON demo account below.
        </Text>
      ) : null}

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
              editable={!busy}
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
                accessory={
                  <Pressable
                    accessibilityLabel={toggleLabel}
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={() => setPasswordVisible((visible) => !visible)}
                    style={({ pressed }) => [styles.visibilityToggle, pressed && styles.pressed]}
                  >
                    <Feather name={passwordVisible ? 'eye-off' : 'eye'} color={lightTheme.colors.accent} size={lightTheme.sizes.icon} accessible={false} />
                  </Pressable>
                }
                editable={!busy}
                returnKeyType="go"
                onSubmitEditing={() => { void submit(); }}
              />
            )}
          />
        </View>
        {errors.root?.service?.message ? (
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.description}>
            {errors.root.service.message}
          </Text>
        ) : null}
        {sessionExpired ? (
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.notice}>
            Your saved session is no longer valid. Sign in again.
          </Text>
        ) : null}
        <Button
          label={busy ? 'Signing in…' : 'Sign in'}
          disabled={busy}
          onPress={() => { void submit(); }}
        />
      </View>

      <View style={styles.demo}>
        <Button
          label="Fill demo credentials"
          variant="secondary"
          disabled={busy}
          onPress={() => {
            const { username, password } = demoCredentials();
            setValue('username', username, { shouldValidate: true });
            setValue('password', password, { shouldValidate: true });
          }}
        />
      </View>

      <Pressable
        accessibilityRole="link"
        disabled={busy}
        onPress={() => {
          navigation.setParams({ registrationComplete: undefined });
          navigation.navigate('Register');
        }}
        style={styles.secondaryAction}
      >
        <Text style={styles.linkText}>Create an account</Text>
      </Pressable>
      {developmentPreviewEnabled() ? (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => dispatch(openPreview())}
          style={styles.secondaryAction}
        >
          <Text style={styles.linkText}>Preview main tabs</Text>
        </Pressable>
      ) : null}
    </AuthFormLayout>
  );
}

const styles = StyleSheet.create({
  brand: {
    gap: lightTheme.spacing.sm,
    marginBottom: lightTheme.spacing.lg,
  },
  title: {
    ...lightTheme.typography.display,
    color: lightTheme.colors.surface,
    flexShrink: 1,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: lightTheme.spacing.sm },
  heroDescription: { ...lightTheme.typography.body, color: lightTheme.colors.surface },
  description: {
    ...lightTheme.typography.body,
    color: lightTheme.colors.muted,
  },
  form: {
    gap: lightTheme.spacing.md,
    backgroundColor: lightTheme.colors.glassSurface,
    borderRadius: lightTheme.radii.md,
    borderWidth: 1,
    borderColor: lightTheme.colors.border,
    padding: lightTheme.spacing.md,
    ...lightTheme.elevation.low,
  },
  notice: {
    ...lightTheme.typography.body,
    color: lightTheme.colors.primary,
    backgroundColor: lightTheme.colors.aqua,
    borderRadius: lightTheme.radii.sm,
    padding: lightTheme.spacing.lg,
    marginBottom: lightTheme.spacing.lg,
  },
  visibilityToggle: {
    minHeight: lightTheme.sizes.touchTarget,
    minWidth: lightTheme.sizes.touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: lightTheme.radii.sm,
  },
  pressed: { backgroundColor: lightTheme.interaction.pressedSurface },
  linkText: {
    ...lightTheme.typography.label,
    color: lightTheme.colors.accent,
    textDecorationLine: 'underline',
  },
  demo: {
    gap: lightTheme.spacing.sm,
    marginTop: lightTheme.spacing.md,
  },
  secondaryAction: {
    minHeight: 48,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: lightTheme.spacing.md,
  },
});
