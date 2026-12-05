import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { AuthLink, AuthTextField, Button, OnboardingScreen } from '@/components';
import { logInSchema, type LogInForm } from '@/features/auth/schemas';
import { useAuthActions, useSession } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';
import { useAuthStore } from '@/store/auth';

export default function LogInScreen() {
  const { logIn } = useAuthActions();
  const { hasCompletedProfileSetup, user } = useSession();
  const { message: routeMessage } = useLocalSearchParams<{ message?: string }>();
  const [successMessage, setSuccessMessage] = useState(typeof routeMessage === 'string' ? routeMessage : '');

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LogInForm>({
    resolver: zodResolver(logInSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      const success = await logIn({ email, password });
      if (success) {
        const currentUser = useAuthStore.getState().user;
        if (currentUser && currentUser.emailConfirmed === false) {
          router.replace('/(welcome)/48-confirm-email' as any);
          return;
        }
        router.replace(hasCompletedProfileSetup ? '/(tabs)/home' : ('/(welcome)/43-profile-setup' as any));
        return;
      }

      setError('password', {
        type: 'validate',
        message: 'No account was found for this email on this device.',
      });
    } catch (error) {
      console.error('Could not log in to the local account:', error);
      setError('root', {
        type: 'server',
        message: 'We could not log you in. Please try again.',
      });
    }
  });

  return (
    <OnboardingScreen>
      <AppText accessibilityRole="header" style={styles.title}>
        Welcome back
      </AppText>

      <Controller
        control={control}
        name="email"
        render={({ field }) => (
          <AuthTextField
            autoCapitalize="none"
            autoComplete="email"
            errorMessage={errors.email?.message}
            keyboardType="email-address"
            label="Email"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            placeholder="you@example.com"
            textContentType="emailAddress"
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <AuthTextField
            autoCapitalize="none"
            autoComplete="current-password"
            errorMessage={errors.password?.message}
            label="Password"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            password
            placeholder="Your password"
            textContentType="password"
            value={field.value}
          />
        )}
      />

      <AuthLink
        href="/(welcome)/05-reset"
        label="Forgot password?"
        style={styles.forgotLink}
      />
      {successMessage ? (
        <AppText style={styles.successMessage}>
          {successMessage}
        </AppText>
      ) : null}
      {errors.root?.message ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          {errors.root.message}
        </AppText>
      ) : null}
      <Button
        disabled={isSubmitting}
        label={isSubmitting ? 'Logging in…' : 'Log in'}
        onPress={() => {
          void onSubmit();
        }}
      />
      <View style={styles.footer}>
        <AppText style={styles.footerText}>New here? </AppText>
        <AuthLink href="/(welcome)/04-sign-up" label="Create an account" />
      </View>
      <AppText style={styles.mockNotice}>
        Demo login works only with an email registered on this device.
      </AppText>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    lineHeight: Fonts.size.screenTitle + Spacing.small,
    marginTop: Spacing.sectionGap,
    marginBottom: Spacing.small,
  },
  footer: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 'auto',
    paddingTop: Spacing.large,
  },
  footerText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.label,
  },
  forgotLink: {
    alignSelf: 'flex-end',
  },
  mockNotice: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
    textAlign: 'center',
  },
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  successMessage: {
    color: Colors.primary,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    marginBottom: Spacing.small,
  },
});

