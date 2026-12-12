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
import { themedStyles, useAppearance } from '../../shared/theme/Appearance';
import { travelPhotos } from '../../shared/travelPhotography';
import { AuthFormLayout } from './AuthFormLayout';
import { AuthServiceError, login } from './authService';
import { selectAuthStatus, selectSessionExpired, signInFailed, signInStarted, signInSucceeded } from './authSlice';
import { matchesConfiguredAccount, classroomRestricted, publicDemoAccount } from './demoLogin';
import { loginSchema, type LoginValues } from './schemas';
import { saveSessionTokens, SessionStorageError } from './sessionStorage';

export function LoginScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  const styles = useStyles();
  const {theme: lightTheme} = useAppearance();
  const appStore = useAppStore();
  const { dispatch } = appStore;
  const authStatus = useAppSelector(selectAuthStatus);
  const sessionExpired = useAppSelector(selectSessionExpired);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const restricted = classroomRestricted();
  const {
    control,
    handleSubmit,
    reset,
    setFocus,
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
      if (restricted && !await matchesConfiguredAccount(values.username, values.password)) {
        throw new AuthServiceError('invalid-credentials');
      }
      const { profile, tokens } = await login({ ...values, username: values.username.trim().toLowerCase() });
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
    <AuthFormLayout
      photo={travelPhotos.ella}
      location="Ella, Sri Lanka"
      photoContent={<View style={styles.brandRow}><BrandMark /><Text style={styles.wordmark}>{appName}</Text></View>}
    >
      <View style={styles.brand}>
        <Text accessibilityRole="header" accessibilityLabel="Welcome back to TerraTrail" style={styles.title}>Welcome back.</Text>
        <Text style={styles.description}>Sign in to explore countries and keep a travel journal.</Text>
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
              placeholder="Your username"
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
                placeholder="Your password"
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
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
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
          busy={busy}
          icon="log-in"
          onPress={() => { void submit(); }}
        />
      </View>

      <View style={styles.accountActions}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Create an account"
        disabled={busy}
        onPress={() => {
          navigation.setParams({ registrationComplete: undefined });
          navigation.navigate('Register');
        }}
        style={({ pressed }) => [styles.createAccount, pressed && styles.pressed]}
      >
        <Feather name="user-plus" color={lightTheme.colors.accent} size={lightTheme.sizes.icon} accessible={false} />
        <Text style={styles.linkText}>Create an account</Text>
      </Pressable>
      {!restricted ? (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Fills in the public DummyJSON demo credentials"
          disabled={busy}
          onPress={() => {
            reset(publicDemoAccount);
            setPasswordVisible(false);
          }}
          style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}
        >
          <Text style={styles.linkText}>Use demo account</Text>
        </Pressable>
      ) : null}
      </View>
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

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  brand: {
    gap: lightTheme.spacing.sm,
    marginBottom: lightTheme.spacing.lg,
  },
  title: {
    ...lightTheme.typography.display,
    color: lightTheme.colors.primary,
    flexShrink: 1,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: lightTheme.spacing.sm, paddingEnd: lightTheme.spacing.md, backgroundColor: '#0C3035', borderRadius: lightTheme.radii.sm },
  wordmark: { ...lightTheme.typography.heading, fontSize: 19, color: '#FFFFFF' },
  description: {
    ...lightTheme.typography.body,
    color: lightTheme.colors.muted,
  },
  error: { ...lightTheme.typography.body, color: lightTheme.colors.error },
  form: {
    gap: lightTheme.spacing.md,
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
    flexShrink: 1,
  },
  accountActions: {
    gap: lightTheme.spacing.sm,
    marginTop: lightTheme.spacing.lg,
    paddingTop: lightTheme.spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: lightTheme.colors.border,
  },
  createAccount: {
    minHeight: lightTheme.sizes.touchTarget, padding: lightTheme.spacing.sm, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: lightTheme.spacing.sm, borderWidth: 1,
    borderColor: lightTheme.colors.controlBorder, borderRadius: lightTheme.radii.md, backgroundColor: lightTheme.colors.surface,
  },
  secondaryAction: {
    minHeight: 48,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: lightTheme.spacing.md,
    borderRadius: lightTheme.radii.sm,
  },
}));
