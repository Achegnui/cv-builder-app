import { router, useLocalSearchParams } from 'expo-router';
import { AlertTriangle } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Icon, OnboardingScreen, ScreenHeader } from '@/components';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function FailedScreen() {
  const { colors } = useTheme();
  const { reference } = useLocalSearchParams<{ reference?: string }>();

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="" />
      <View style={[styles.alertCircle, { backgroundColor: colors.alertSurface }]}>
        <Icon color={colors.alertText} icon={AlertTriangle} size={Spacing.large} />
      </View>
      <AppText style={[styles.title, { color: colors.ink }]}>Payment not completed</AppText>
      <AppText style={[styles.message, { color: colors.mutedText }]}>
        The request expired or was declined. If money left your account, contact support with the reference below.
      </AppText>
      <Card>
        <AppText style={[styles.referenceText, { color: colors.ink }]} translate={false}>
          {`Reference: ${reference ?? 'MOMO-XXXXXX'}`}
        </AppText>
      </Card>
      <View style={styles.actions}>
        <Button label="Try again" onPress={() => router.replace('/(account)/34-checkout')} />
        <Button label="Change number" onPress={() => router.replace('/(account)/34-checkout')} variant="ghost" />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
    gap: Spacing.sectionGap,
  },
  alertCircle: {
    width: Spacing.extraLarge,
    height: Spacing.extraLarge,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    textAlign: 'center',
  },
  message: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    textAlign: 'center',
  },
  referenceText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
    textAlign: 'center',
  },
  actions: {
    gap: Spacing.medium,
  },
});
