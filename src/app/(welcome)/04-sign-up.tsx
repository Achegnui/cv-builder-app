import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { AuthLink, AuthTextField, Button, OnboardingScreen } from '@/components';
import { signUpSchema, type SignUpForm } from '@/features/auth/schemas';
import { useAuthActions } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function SignUpScreen() {
  const { colors } = useTheme();
  const { signUp } = useAuthActions();
  const { email: paramEmail } = useLocalSearchParams<{ email?: string }>();
  const prefillEmail = typeof paramEmail === 'string' ? paramEmail : '';

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: prefillEmail, password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    try {
      await signUp({ name, email, password });
      router.replace({
        pathname: '/(welcome)/48-confirm-email',
        params: { email: email.trim() },
      } as any);
    } catch (error: any) {
      console.error('Could not create the account:', error);
      setError('root', {
        type: 'server',
        message: error?.message || 'We could not create your account. Please try again.',
      });
    }
  });

  return (
    <OnboardingScreen>
      <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>
        Create your account
      </AppText>

      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <AuthTextField
            autoCapitalize="words"
            autoComplete="name"
            errorMessage={errors.name?.message}
            label="Full name"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            placeholder="Your full name"
            textContentType="name"
            value={field.value}
          />
        )}
      />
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
            autoComplete="new-password"
            errorMessage={errors.password?.message}
            label="Password"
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
            label="Confirm password"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            password
            placeholder="Type it again"
            textContentType="newPassword"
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
        label={isSubmitting ? 'Creating account…' : 'Sign up'}
        onPress={() => {
          void onSubmit();
        }}
      />
      <View style={styles.footer}>
        <AppText style={[styles.footerText, { color: colors.mutedText }]}>Already have an account? </AppText>
        <AuthLink href="/(welcome)/36-log-in" label="Log in" />
      </View>
      <AppText style={[styles.mockNotice, { color: colors.mutedText }]}>
        Demo account only. Your password is never saved.
      </AppText>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  title: {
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
  },
  footerText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.label,
  },
  mockNotice: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
    textAlign: 'center',
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});

