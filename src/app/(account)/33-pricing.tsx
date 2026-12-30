import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { Fonts, Spacing, useTheme } from '@/theme';

import { PASS_PRICE_XAF } from '@/config/pricing';
import { useEntitlement } from '@/data/hooks';

export default function PricingScreen() {
  const { colors } = useTheme();
  const formattedPrice = `${PASS_PRICE_XAF.toLocaleString()} XAF`;
  const { isActive, expiresAt } = useEntitlement();
  const expiryDate = expiresAt ? new Date(expiresAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) : null;

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader
        onBack={() => router.back()}
        subtitle="Pay once for 30 days. It ends on its own. No automatic renewal."
        title="30-day pass"
      />
      <Card style={[styles.featured, { borderColor: colors.primary }]}>
        <AppText style={[styles.badge, { backgroundColor: colors.mint, color: colors.darkTealText }]}>30-day pass</AppText>
        <AppText style={[styles.price, { color: colors.ink }]} translate={false}>{formattedPrice}</AppText>
        <AppText style={[styles.description, { color: colors.mutedText }]}>PDF exports with no watermark</AppText>
        <AppText style={[styles.description, { color: colors.mutedText }]}>We remind you 7 days before it ends</AppText>
        {isActive && expiryDate ? (
          <AppText style={[styles.activeText, { color: colors.darkTealText }]}>{`Pass active until ${expiryDate}`}</AppText>
        ) : null}
      </Card>
      <Card>
        <AppText style={[styles.freeTitle, { color: colors.ink }]}>Free</AppText>
        <AppText style={[styles.description, { color: colors.mutedText }]}>Build and preview. Exports have a watermark.</AppText>
      </Card>
      {!isActive ? (
        <Button label="Get a 30-day pass" onPress={() => router.push('/(account)/34-checkout')} />
      ) : null}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  featured: {
    borderWidth: Spacing.hairline * 2,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    borderRadius: Spacing.radiusPill,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  price: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  activeText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
    marginTop: Spacing.extraSmall,
  },
  freeTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
});
