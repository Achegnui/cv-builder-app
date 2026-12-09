import { router, useLocalSearchParams } from 'expo-router';
import { AlertTriangle } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText, useTranslate } from '@/components/app-text';

import { Button, Icon, OnboardingScreen } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

export default function LinkExpiredScreen() {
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
        <View style={styles.iconBadge}>
          <Icon icon={AlertTriangle} color={Colors.alertText} size={Spacing.iconSize * 2} />
        </View>
        <AppText accessibilityRole="header" style={styles.title}>
          {t('This code has expired')}
        </AppText>
        <AppText style={styles.description}>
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
    backgroundColor: '#FDE8E8',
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
  actions: {
    width: '100%',
    gap: Spacing.medium,
    marginTop: Spacing.large,
  },
});
