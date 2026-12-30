import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { AuthTextField, Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { newPasswordSchema, type NewPasswordForm } from '@/features/auth/schemas';
import { useAuthActions } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';
import { useAuthStore } from '@/store/auth';

export default function SetNewPasswordScreen() {
  const { colors } = useTheme();
  const { resetPassword } = useAuthActions();
  const setRecoveryInProgress = useAuthStore((state) => state.setRecoveryInProgress);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordForm>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const handleBack = () => {
    setRecoveryInProgress(false);
    router.replace('/(welcome)/36-log-in');
  };

  const onSubmit = handleSubmit(async ({ password }) => {
    try {
      await resetPassword(password);
      setRecoveryInProgress(false);
      router.replace({
        pathname: '/(welcome)/36-log-in',
        params: { message: 'Password updated. Log in with your new password.' },
      } as any);
    } catch (error: any) {
      console.error('Could not reset password:', error);
      const code = error?.code || error?.error_code || '';
      const msg = error?.message || '';
      let message = 'We could not update your password. Please try again.';
      if (code === 'same_password' || msg.toLowerCase().includes('same password') || msg.toLowerCase().includes('different')) {
        message = 'Choose a password different from your old one';
      } else if (code === 'weak_password' || msg.toLowerCase().includes('weak') || msg.toLowerCase().includes('at least 8') || msg.toLowerCase().includes('characters')) {
        message = 'Password must be at least 8 characters and contain letters and numbers.';
      }
      setError('root', {
        type: 'server',
        message,
      });
    }
  });

  return (
    <OnboardingScreen>
      <ScreenHeader onBack={handleBack} title="" />
      <View style={styles.intro}>
        <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>
          Set a new password
        </AppText>
        <AppText style={[styles.subtitle, { color: colors.mutedText }]}>Choose a password you have not used here before.</AppText>
      </View>

      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <AuthTextField
            autoCapitalize="none"
            autoComplete="new-password"
            errorMessage={errors.password?.message}
            label="New password"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            password
            placeholder="At least 8 characters"
            textContentType="newPassword"
            value={field.value}
          />
        )}
      />
      <Controller
        control={control}
        name="confirmPassword"
        render={({ field }) => (
          <AuthTextField
            autoCapitalize="none"
            autoComplete="new-password"
            errorMessage={errors.confirmPassword?.message}
            label="Confirm new password"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            password
            placeholder="Type it again"
            textContentType="newPassword"
            value={field.value}
          />
        )}
      />

      <Card style={[styles.hintCard, { backgroundColor: colors.cardSurface }]}>
        <AppText style={[styles.hintText, { color: colors.mutedText }]}>
          Use at least 8 characters, with letters and numbers.
        </AppText>
      </Card>

      {errors.root?.message ? (
        <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
          {errors.root.message}
        </AppText>
      ) : null}

      <View style={styles.actions}>
        <Button
          disabled={isSubmitting}
          label={isSubmitting ? 'Saving…' : 'Save new password'}
          onPress={() => {
            void onSubmit();
          }}
        />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: Spacing.small,
    marginTop: Spacing.small,
    marginBottom: Spacing.medium,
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
  hintCard: {
    paddingVertical: Spacing.medium,
  },
  hintText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    marginTop: 'auto',
    paddingTop: Spacing.large,
    paddingBottom: Spacing.large,
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
