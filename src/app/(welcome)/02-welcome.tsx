import { router } from 'expo-router';
import { CheckCircle2, Globe2, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Icon, OnboardingScreen } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

export default function WelcomeScreen() {
  return (
    <OnboardingScreen>
      <View style={styles.intro}>
        <AppText style={styles.title}>One profile. Every CV format.</AppText>
        <AppText style={styles.subtitle}>
          Enter your details once. We adapt the format and check for mistakes.
        </AppText>
      </View>

      <Card style={styles.featureCard}>
        <View style={styles.iconBadge}>
          <Icon icon={Globe2} color={Colors.primary} />
        </View>
        <View style={styles.featureCopy}>
          <AppText style={styles.featureTitle}>Region switch</AppText>
          <AppText style={styles.featureDescription}>US, UK, German, academic</AppText>
        </View>
      </Card>

      <Card style={styles.featureCard}>
        <View style={styles.iconBadge}>
          <Icon icon={ShieldCheck} color={Colors.primary} />
        </View>
        <View style={styles.featureCopy}>
          <AppText style={styles.featureTitle}>Honest AI</AppText>
          <AppText style={styles.featureDescription}>Only uses facts you entered</AppText>
        </View>
      </Card>

      <Card style={styles.featureCard}>
        <View style={styles.iconBadge}>
          <Icon icon={CheckCircle2} color={Colors.primary} />
        </View>
        <View style={styles.featureCopy}>
          <AppText style={styles.featureTitle}>CV Doctor</AppText>
          <AppText style={styles.featureDescription}>Catches errors before you apply</AppText>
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
          onPress={() => router.navigate('/(welcome)/04-sign-up')}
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
    backgroundColor: Colors.mint,
  },
  featureCopy: {
    flex: 1,
    gap: Spacing.extraSmall / 2,
  },
  featureTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  featureDescription: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    gap: Spacing.medium,
    marginTop: 'auto',
    paddingTop: Spacing.large,
  },
});
