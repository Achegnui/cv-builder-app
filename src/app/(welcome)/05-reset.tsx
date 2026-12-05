import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { AuthTextField, Button, OnboardingScreen } from '@/components';
import { resetPasswordSchema, type ResetPasswordForm } from '@/features/auth/schemas';
import { useAuthActions } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';

export default function ResetScreen() {
  const { requestPasswordReset } = useAuthActions();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await requestPasswordReset(email);
      router.push({
        pathname: '/(welcome)/37-check-email',
        params: { email: email.trim() },
      });
    } catch (error) {
      console.error('Could not start the mock password reset:', error);
      setError('root', {
        type: 'server',
        message: 'We could not prepare the reset email. Please try again.',
      });
    }
  });

  return (
    <OnboardingScreen>
      <View style={styles.intro}>
        <AppText accessibilityRole="header" style={styles.title}>
          Reset your password
        </AppText>
        <AppText style={styles.subtitle}>Enter your email and we will send a secure link.</AppText>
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
        <AppText accessibilityRole="alert" style={styles.error}>
          {errors.root.message}
        </AppText>
      ) : null}
      <Button
        disabled={isSubmitting}
        label={isSubmitting ? 'Sending…' : 'Send reset link'}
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
    marginTop: Spacing.sectionGap,
    marginBottom: Spacing.small,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    lineHeight: Fonts.size.screenTitle + Spacing.small,
  },
  subtitle: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    lineHeight: Fonts.size.body + Spacing.small,
  },
  actions: {
    marginTop: 'auto',
    paddingTop: Spacing.large,
  },
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});

