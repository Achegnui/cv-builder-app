import { router } from 'expo-router';
import { CheckCircle2, Globe2, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Icon, OnboardingScreen } from '@/components';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function WelcomeScreen() {
  const { colors } = useTheme();

  return (
    <OnboardingScreen>
      <View style={styles.intro}>
        <AppText style={[styles.title, { color: colors.ink }]}>One profile. Every CV format.</AppText>
        <AppText style={[styles.subtitle, { color: colors.mutedText }]}>
          Enter your details once. We adapt the format and check for mistakes.
        </AppText>
      </View>

      <Card style={styles.featureCard}>
        <View style={[styles.iconBadge, { backgroundColor: colors.mint }]}>
          <Icon icon={Globe2} color={colors.primary} />
        </View>
        <View style={styles.featureCopy}>
          <AppText style={[styles.featureTitle, { color: colors.ink }]}>Region switch</AppText>
          <AppText style={[styles.featureDescription, { color: colors.mutedText }]}>US, UK, German, academic</AppText>
        </View>
      </Card>

      <Card style={styles.featureCard}>
        <View style={[styles.iconBadge, { backgroundColor: colors.mint }]}>
          <Icon icon={ShieldCheck} color={colors.primary} />
        </View>
        <View style={styles.featureCopy}>
          <AppText style={[styles.featureTitle, { color: colors.ink }]}>Honest AI</AppText>
          <AppText style={[styles.featureDescription, { color: colors.mutedText }]}>Only uses facts you entered</AppText>
        </View>
      </Card>

      <Card style={styles.featureCard}>
        <View style={[styles.iconBadge, { backgroundColor: colors.mint }]}>
          <Icon icon={CheckCircle2} color={colors.primary} />
        </View>
        <View style={styles.featureCopy}>
          <AppText style={[styles.featureTitle, { color: colors.ink }]}>CV Doctor</AppText>
          <AppText style={[styles.featureDescription, { color: colors.mutedText }]}>Catches errors before you apply</AppText>
        </View>
      </Card>

      <View style={styles.actions}>
        <Button
          label="Get started"
          onPress={() => router.navigate('/(welcome)/03-language')}
        />
        <Button
          label="Log in"
          variant="ghost"
          onPress={() => router.navigate('/(welcome)/36-log-in')}
        />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: Spacing.small,
    marginTop: Spacing.sectionGap,
    marginBottom: Spacing.small,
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
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.medium,
  },
  iconBadge: {
    width: Spacing.touchTarget - Spacing.extraSmall,
    height: Spacing.touchTarget - Spacing.extraSmall,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusInput,
  },
  featureCopy: {
    flex: 1,
    gap: Spacing.extraSmall / 2,
  },
  featureTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  featureDescription: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    gap: Spacing.medium,
    marginTop: 'auto',
    paddingTop: Spacing.large,
  },
});
