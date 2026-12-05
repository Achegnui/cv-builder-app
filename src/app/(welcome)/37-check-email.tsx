import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import { Mail } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText, useTranslate } from '@/components/app-text';

import { Button, Icon, OnboardingScreen } from '@/components';
import { useAuthActions } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';

export default function CheckEmailScreen() {
  const t = useTranslate();
  const { requestPasswordReset } = useAuthActions();
  const { email: routeEmail } = useLocalSearchParams<{ email?: string }>();
  const email = typeof routeEmail === 'string' ? routeEmail : '';
  const [message, setMessage] = useState('');

  const openEmailApp = async () => {
    if (!email) {
      setMessage('An email address was not provided. Go back and try again.');
      return;
    }

    try {
      await Linking.openURL(`mailto:${encodeURIComponent(email)}`);
    } catch (error) {
      console.error('Could not open an email app:', error);
      setMessage('No email app is available on this device.');
    }
  };

  const resendResetLink = () => {
    void requestPasswordReset(email);
    setMessage('This is a local demo. No reset email has been sent.');
  };

  return (
    <OnboardingScreen>
      <View style={styles.content}>
        <View style={styles.iconBadge}>
          <Icon icon={Mail} color={Colors.darkTealText} size={Spacing.iconSize * 2} />
        </View>
        <AppText accessibilityRole="header" style={styles.title}>
          Check your email
        </AppText>
        <AppText style={styles.description} translate={false}>
          {t('In the full app, we would send a reset link to ')}
          {email || t('your email address')}.
        </AppText>
        <AppText style={styles.mockNotice}>
          This is a local demo. No reset email has been sent.
        </AppText>
        <View style={styles.actions}>
          <Button label="Open email app" onPress={openEmailApp} />
          <Button label="Resend link" variant="ghost" onPress={resendResetLink} />
          {message ? (
            <AppText accessibilityRole="alert" style={styles.message}>
              {message}
            </AppText>
          ) : null}
          <Button
            label="Back to log in"
            variant="ghost"
            onPress={() => router.replace('/(welcome)/36-log-in')}
          />
        </View>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sectionGap,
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
  mockNotice: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    gap: Spacing.medium,
    marginTop: Spacing.large,
  },
  message: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
});

