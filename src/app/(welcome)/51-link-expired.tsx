import { router, useLocalSearchParams } from 'expo-router';
import { AlertTriangle } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText, useTranslate } from '@/components/app-text';

import { Button, Icon, OnboardingScreen } from '@/components';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function LinkExpiredScreen() {
  const { colors } = useTheme();
  const t = useTranslate();
  const { email: routeEmail } = useLocalSearchParams<{ email?: string }>();
  const email = typeof routeEmail === 'string' ? routeEmail : '';

  const handleSendNewCode = () => {
    router.replace({
      pathname: '/(welcome)/05-reset',
      params: email ? { email } : undefined,
    } as any);
  };

  return (
    <OnboardingScreen>
      <View style={styles.content}>
        <View style={[styles.iconBadge, { backgroundColor: colors.alertSurface }]}>
          <Icon icon={AlertTriangle} color={colors.alertText} size={Spacing.iconSize * 2} />
        </View>
        <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>
          {t('This code has expired')}
        </AppText>
        <AppText style={[styles.description, { color: colors.mutedText }]}>
          {t('Codes work once and only for a short time. Ask for a new one.')}
        </AppText>
        <View style={styles.actions}>
          <Button
            label={t('Send a new code')}
            onPress={handleSendNewCode}
          />
          <Button
            label={t('Back to log in')}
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
    gap: Spacing.medium,
    marginTop: Spacing.large,
  },
});
