import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { AuthTextField, Button, OnboardingScreen, ScreenHeader } from '@/components';
import { resetPasswordSchema, type ResetPasswordForm } from '@/features/auth/schemas';
import { useAuthActions } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function ResetScreen() {
  const { colors } = useTheme();
  const { requestPasswordReset } = useAuthActions();
  const { email: routeEmail } = useLocalSearchParams<{ email?: string }>();
  const prefillEmail = typeof routeEmail === 'string' ? routeEmail : '';

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: prefillEmail },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await requestPasswordReset(email);
    } catch {
      // Never reveal whether an account exists
    }
    router.push({
      pathname: '/(welcome)/37-check-email',
      params: { email: email.trim() },
    });
  });

  return (
    <OnboardingScreen>
      <ScreenHeader onBack={() => router.back()} title="" />
      <View style={styles.intro}>
        <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>
          Reset your password
        </AppText>
        <AppText style={[styles.subtitle, { color: colors.mutedText }]}>
          Enter your email and we will send you a 6-digit code.
        </AppText>
      </View>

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

      {errors.root?.message ? (
        <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
          {errors.root.message}
        </AppText>
      ) : null}
      <Button
        disabled={isSubmitting}
        label={isSubmitting ? 'Sending…' : 'Send code'}
        onPress={() => {
          void onSubmit();
        }}
      />

      <View style={styles.actions}>
        <Button
          label="Back to log in"
          variant="ghost"
          onPress={() => router.replace('/(welcome)/36-log-in')}
        />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: Spacing.small,
    marginTop: Spacing.small,
    marginBottom: Spacing.small,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    lineHeight: Fonts.size.screenTitle + Spacing.small,
  },
  subtitle: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    lineHeight: Fonts.size.body + Spacing.small,
  },
  actions: {
    marginTop: 'auto',
    paddingTop: Spacing.large,
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});


