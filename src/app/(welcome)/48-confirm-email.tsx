import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText, useTranslate } from '@/components/app-text';

import { AuthLink, Button, Card, OnboardingScreen, OtpInput } from '@/components';
import { useAuthActions } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';

export default function ConfirmEmailScreen() {
  const t = useTranslate();
  const { verifyOtp, resendConfirmation } = useAuthActions();
  const { email: routeEmail, message: initialMessage } = useLocalSearchParams<{
    email?: string;
    message?: string;
  }>();
  const email = typeof routeEmail === 'string' ? routeEmail : '';

  const [code, setCode] = useState('');
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState(
    typeof initialMessage === 'string' ? initialMessage : '',
  );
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
      await verifyOtp(email, finalCode, 'signup');
      router.replace('/(welcome)/49-email-confirmed');
    } catch (err: any) {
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
      await resendConfirmation(email);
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

  const handleUseDifferentEmail = () => {
    router.replace({
      pathname: '/(welcome)/04-sign-up',
      params: { email },
    } as any);
  };

  if (!email) {
    return null;
  }

  const isLocked = lockoutSeconds > 0;

  return (
    <OnboardingScreen>
      <View style={styles.intro}>
        <AppText accessibilityRole="header" style={styles.title}>
          {t('Enter your code')}
        </AppText>
        <AppText style={styles.subtitle}>
          {t('We sent a 6-digit code to ')}
          {email}
          {t('. It works for 10 minutes.')}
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
        label={t('VERIFICATION CODE')}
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
        label={isVerifying ? t('Verifying…') : t('Confirm')}
        onPress={() => {
          void handleVerify();
        }}
      />

      {!hasError ? (
        <Card style={styles.spamCard}>
          <AppText style={styles.spamText}>
            {t('Check your spam folder if you do not see it.')}
          </AppText>
        </Card>
      ) : null}

      {hasError ? (
        <Button
          label={t('Send a new code')}
          variant="ghost"
          onPress={() => {
            void handleResend();
          }}
        />
      ) : null}

      <View style={styles.helpCard}>
        <AppText style={styles.helpText}>
          {t('No code? Check spam, resend, or ')}
        </AppText>
        <AuthLink href="/(welcome)/36-log-in" label={t('log in instead.')} />
      </View>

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
          label={t('Use a different email')}
          variant="ghost"
          onPress={handleUseDifferentEmail}
        />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: Spacing.small,
    marginTop: Spacing.sectionGap,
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
  spamCard: {
    backgroundColor: Colors.cardSurface,
    width: '100%',
    paddingVertical: Spacing.medium,
    alignItems: 'center',
    marginTop: Spacing.small,
  },
  spamText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
    textAlign: 'center',
  },
  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: Spacing.small,
    minHeight: Spacing.touchTarget,
  },
  helpText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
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
