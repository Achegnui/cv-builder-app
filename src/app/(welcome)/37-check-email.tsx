import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText, useTranslate } from '@/components/app-text';

import { Button, OnboardingScreen, OtpInput, ScreenHeader } from '@/components';
import { useAuthActions } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';
import { useAuthStore } from '@/store/auth';

export default function CheckEmailScreen() {
  const t = useTranslate();
  const { verifyOtp, requestPasswordReset } = useAuthActions();
  const setRecoveryInProgress = useAuthStore((state) => state.setRecoveryInProgress);
  const { email: routeEmail } = useLocalSearchParams<{ email?: string }>();
  const email = typeof routeEmail === 'string' ? routeEmail : '';

  const [code, setCode] = useState('');
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(60);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    if (!email) {
      router.back();
    }
  }, [email]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const interval = setInterval(() => {
      setLockoutSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutSeconds]);

  const handleVerify = async (codeToVerify?: string) => {
    const finalCode = (codeToVerify ?? code).trim();
    if (finalCode.length !== 6 || isVerifying || lockoutSeconds > 0) return;

    setIsVerifying(true);
    setHasError(false);
    setErrorMessage('');

    try {
      await verifyOtp(email, finalCode, 'recovery');
      setRecoveryInProgress(true);
      router.replace('/(welcome)/50-set-new-password');
    } catch (err: any) {
      const msg = err?.message?.toLowerCase() || '';
      if (msg.includes('expired')) {
        router.replace({
          pathname: '/(welcome)/51-link-expired',
          params: { email },
        } as any);
        return;
      }

      const nextAttempts = wrongAttempts + 1;
      setWrongAttempts(nextAttempts);
      setCode('');
      setHasError(true);
      setErrorMessage(t('That code is wrong or has expired. Check it and try again.'));

      if (nextAttempts >= 5) {
        setLockoutSeconds(60);
        setWrongAttempts(0);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isVerifying) return;
    try {
      await requestPasswordReset(email);
      setResendCooldown(60);
      setHasError(false);
      setErrorMessage('');
    } catch (err: any) {
      if (err?.message?.includes('Please wait')) {
        setErrorMessage(t('Please wait a moment before asking again.'));
      } else {
        setErrorMessage(err?.message || t('Please wait a moment before asking again.'));
      }
    }
  };

  const handleCodeChange = (text: string) => {
    setCode(text);
    if (hasError) {
      setHasError(false);
      setErrorMessage('');
    }
  };

  if (!email) {
    return null;
  }

  const isLocked = lockoutSeconds > 0;

  return (
    <OnboardingScreen>
      <ScreenHeader onBack={() => router.back()} title="" />
      <View style={styles.intro}>
        <AppText accessibilityRole="header" style={styles.title}>
          {t('Enter your reset code')}
        </AppText>
        <AppText style={styles.subtitle}>
          {t('If an account exists for ')}
          {email}
          {t(', we sent a 6-digit code. It works for 10 minutes.')}
        </AppText>
      </View>

      <OtpInput
        value={code}
        onChangeText={handleCodeChange}
        onComplete={(entered) => {
          void handleVerify(entered);
        }}
        error={hasError}
        disabled={isVerifying || isLocked}
        label={t('RESET CODE')}
        accessibilityLabel={t('Verification code, 6 digits')}
      />

      {isLocked ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          {t(`Too many attempts. Please wait ${lockoutSeconds} seconds.`)}
        </AppText>
      ) : errorMessage ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          {errorMessage}
        </AppText>
      ) : null}

      <Button
        disabled={code.length !== 6 || isVerifying || isLocked}
        label={isVerifying ? t('Verifying…') : t('Verify code')}
        onPress={() => {
          void handleVerify();
        }}
      />

      {hasError ? (
        <Button
          label={t('Send a new code')}
          variant="ghost"
          onPress={() => {
            void handleResend();
          }}
        />
      ) : null}

      <View style={styles.actions}>
        {resendCooldown > 0 ? (
          <AppText style={styles.resendText}>
            {t(`Did not get it? Resend in ${resendCooldown} seconds`)}
          </AppText>
        ) : (
          <Button
            label={t('Resend code')}
            variant="ghost"
            onPress={() => {
              void handleResend();
            }}
          />
        )}
        <Button
          label={t('Back to log in')}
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
    marginBottom: Spacing.medium,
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
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    marginTop: 'auto',
    paddingTop: Spacing.large,
    gap: Spacing.small,
    alignItems: 'center',
    width: '100%',
  },
  resendText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.label,
    textAlign: 'center',
    minHeight: Spacing.touchTarget,
    lineHeight: Spacing.touchTarget,
  },
});

