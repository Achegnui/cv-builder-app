import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import { Mail } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText, useTranslate } from '@/components/app-text';

import { Button, Card, Icon, OnboardingScreen } from '@/components';
import { useAuthActions, useSession } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';

export default function ConfirmEmailScreen() {
  const t = useTranslate();
  const { user } = useSession();
  const { confirmEmail, resendConfirmation } = useAuthActions();
  const email = user?.email || 'alex@example.com';
  const [message, setMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((c) => (c > 1 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const openEmailApp = async () => {
    try {
      await Linking.openURL(`mailto:${encodeURIComponent(email)}`);
    } catch (error) {
      console.error('Could not open an email app:', error);
      setMessage(t('No email app is available on this device.'));
    }
  };

  const handleResend = () => {
    void resendConfirmation();
    setCooldown(30);
    setMessage(t('Verification email resent.'));
  };

  const handleUseDifferentEmail = () => {
    router.replace({
      pathname: '/(welcome)/04-sign-up',
      params: { email },
    } as any);
  };

  const simulateConfirm = () => {
    void confirmEmail();
    router.replace('/(welcome)/49-email-confirmed' as any);
  };

  const simulateExpired = () => {
    router.replace('/(welcome)/51-link-expired' as any);
  };

  return (
    <OnboardingScreen>
      <View style={styles.content}>
        <View style={styles.iconBadge}>
          <Icon icon={Mail} color={Colors.darkTealText} size={Spacing.iconSize * 2} />
        </View>
        <AppText accessibilityRole="header" style={styles.title}>
          {t('Confirm your email')}
        </AppText>
        <AppText style={styles.description}>
          {t('We sent a link to ')}
          {email}. {t('Open it on this phone to finish creating your account.')}
        </AppText>

        <Card style={styles.spamCard}>
          <AppText style={styles.spamText}>
            {t('Check your spam folder if you do not see it.')}
          </AppText>
        </Card>

        <View style={styles.actions}>
          <Button label={t('Open email app')} onPress={openEmailApp} />
          <Button
            disabled={cooldown > 0}
            label={cooldown > 0 ? t(`You can resend in ${cooldown} seconds`) : t('Resend email')}
            variant="ghost"
            onPress={handleResend}
          />
          {message ? (
            <AppText accessibilityRole="alert" style={styles.message}>
              {message}
            </AppText>
          ) : null}
          <Button
            label={t('Use a different email')}
            variant="ghost"
            onPress={handleUseDifferentEmail}
          />
        </View>

        {__DEV__ ? (
          <View style={styles.devSection}>
            <AppText style={styles.devTitle}>DEV ONLY</AppText>
            <View style={styles.devButtons}>
              <Button
                label={t('Simulate: open confirmation link')}
                variant="ghost"
                onPress={simulateConfirm}
              />
              <Button
                label={t('Simulate: expired link')}
                variant="ghost"
                onPress={simulateExpired}
              />
            </View>
          </View>
        ) : null}
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.medium,
    paddingVertical: Spacing.large,
  },
  iconBadge: {
    width: Spacing.touchTarget * 2,
    height: Spacing.touchTarget * 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
    backgroundColor: Colors.mint,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    lineHeight: Fonts.size.screenTitle + Spacing.small,
    textAlign: 'center',
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    lineHeight: Fonts.size.body + Spacing.small,
    textAlign: 'center',
  },
  spamCard: {
    backgroundColor: Colors.cardSurface,
    width: '100%',
    paddingVertical: Spacing.medium,
    alignItems: 'center',
  },
  spamText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    gap: Spacing.small,
    marginTop: Spacing.medium,
  },
  message: {
    color: Colors.primary,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  devSection: {
    marginTop: Spacing.large,
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    paddingTop: Spacing.medium,
    alignItems: 'center',
    gap: Spacing.small,
  },
  devTitle: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
  devButtons: {
    width: '100%',
    gap: Spacing.extraSmall,
  },
});
