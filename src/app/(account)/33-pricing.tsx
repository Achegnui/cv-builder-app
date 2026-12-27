import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

import { PASS_PRICE_XAF } from '@/config/pricing';
import { useEntitlement } from '@/data/hooks';

export default function PricingScreen() {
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
      <Card style={styles.featured}>
        <AppText style={styles.badge}>30-day pass</AppText>
        <AppText style={styles.price} translate={false}>{formattedPrice}</AppText>
        <AppText style={styles.description}>PDF exports with no watermark</AppText>
        <AppText style={styles.description}>We remind you 7 days before it ends</AppText>
        {isActive && expiryDate ? (
          <AppText style={styles.activeText}>{`Pass active until ${expiryDate}`}</AppText>
        ) : null}
      </Card>
      <Card>
        <AppText style={styles.freeTitle}>Free</AppText>
        <AppText style={styles.description}>Build and preview. Exports have a watermark.</AppText>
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
  activeText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
    marginTop: Spacing.extraSmall,
  },
  freeTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
});
