import { useEffect } from 'react';
import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText, useTranslate } from '@/components/app-text';

import { Button, Icon, OnboardingScreen } from '@/components';
import { useAuthActions, useSession } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function EmailConfirmedScreen() {
  const t = useTranslate();
  const { colors } = useTheme();
  const { hasCompletedProfileSetup } = useSession();
  const { confirmEmail } = useAuthActions();

  useEffect(() => {
    void confirmEmail();
  }, [confirmEmail]);

  const handleContinue = () => {
    if (!hasCompletedProfileSetup) {
      router.replace('/(welcome)/43-profile-setup' as any);
    } else {
      router.replace('/(tabs)/home');
    }
  };

  return (
    <OnboardingScreen>
      <View style={styles.content}>
        <View style={[styles.iconBadge, { backgroundColor: colors.mint }]}>
          <Icon icon={Check} color={colors.primary} size={Spacing.iconSize * 2} />
        </View>
        <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>
          {t('Email confirmed')}
        </AppText>
        <AppText style={[styles.description, { color: colors.mutedText }]}>
          {t('Your account is ready. Next, tell us a little about you so every CV starts filled in.')}
        </AppText>
        <View style={styles.actions}>
          <Button label={t('Continue')} onPress={handleContinue} />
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
    paddingVertical: Spacing.large,
  },
  iconBadge: {
    width: Spacing.touchTarget * 2,
    height: Spacing.touchTarget * 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    lineHeight: Fonts.size.screenTitle + Spacing.small,
    textAlign: 'center',
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    lineHeight: Fonts.size.body + Spacing.small,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    marginTop: Spacing.large,
  },
});
