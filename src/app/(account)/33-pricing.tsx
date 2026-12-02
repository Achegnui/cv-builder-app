import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

export default function PricingScreen() {
  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader
        onBack={() => router.back()}
        subtitle="Pay once. No trial that renews on its own."
        title="Fair pricing"
      />
      <Card style={styles.featured}>
        <AppText style={styles.badge}>One-time pass</AppText>
        <AppText style={styles.price}>US$4.99</AppText>
        <AppText style={styles.description}>Demo price — no real payment</AppText>
        <AppText style={styles.description}>Unlimited exports for 30 days</AppText>
        <AppText style={styles.description}>No watermark, PDF and Word</AppText>
      </Card>
      <Card>
        <AppText style={styles.freeTitle}>Free</AppText>
        <AppText style={styles.description}>Build and preview. Exports have a watermark.</AppText>
      </Card>
      <Button label="Unlock exports" onPress={() => router.push('/(account)/34-checkout')} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  featured: {
    borderColor: Colors.primary,
    borderWidth: Spacing.hairline * 2,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    borderRadius: Spacing.radiusPill,
    backgroundColor: Colors.mint,
    color: Colors.darkTealText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  price: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  freeTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
});
