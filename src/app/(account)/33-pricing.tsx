import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { Fonts, Spacing, useTheme } from '@/theme';

import { PRO_PLANS, getProPlan, type ProPlanId } from '@/config/pricing';
import { useEntitlement } from '@/data/hooks';

export default function PricingScreen() {
  const { colors } = useTheme();
  const { isActive, expiresAt } = useEntitlement();
  const expiryDate = expiresAt ? new Date(expiresAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) : null;
  const [selectedPlan, setSelectedPlan] = useState<ProPlanId>('pro30');
  const activePlan = getProPlan(selectedPlan);

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader
        onBack={() => router.back()}
        subtitle="Choose Free or Pro. Pro passes end on their own. No automatic renewal."
        title="Plans"
      />
      <View style={styles.plansRow}>
        <Card style={styles.planCard}>
          <AppText style={[styles.planTitle, { color: colors.ink }]}>Free</AppText>
          <AppText style={[styles.planPrice, { color: colors.ink }]}>0 XAF</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>Build CVs and save jobs</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>Free PDF footer</AppText>
        </Card>
        <Card style={[styles.planCard, { borderColor: colors.primary }]}>
          <AppText style={[styles.planTitle, { color: colors.ink }]}>Pro</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>No watermark</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>Unlimited CVs and saved jobs</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>More AI use</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>Claude writing — Coming soon</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>Cover letters — Coming soon</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>Word export — Coming soon</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>Share link — Coming soon</AppText>
        </Card>
      </View>
      <View style={styles.durationRow}>
        {PRO_PLANS.map((plan) => {
          const selected = selectedPlan === plan.id;
          return (
            <Pressable
              key={plan.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setSelectedPlan(plan.id)}
              style={[
                styles.durationOption,
                { borderColor: colors.cardBorder, backgroundColor: colors.cardSurface },
                selected && { borderColor: colors.primary, borderWidth: Spacing.hairline * 2 },
              ]}>
              <AppText style={[styles.durationTitle, { color: colors.ink }]}>{`${plan.days} days`}</AppText>
              <AppText style={[styles.description, { color: colors.mutedText }]} translate={false}>
                {`${plan.priceXaf.toLocaleString()} XAF`}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {isActive && expiryDate ? (
        <AppText style={[styles.activeText, { color: colors.darkTealText }]}>{`Pro active until ${expiryDate}`}</AppText>
      ) : null}
      {!isActive ? (
        <Button
          label={`Get Pro - ${activePlan.days} days`}
          onPress={() => router.push({ pathname: '/(account)/34-checkout', params: { plan: activePlan.id } })}
        />
      ) : null}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  plansRow: {
    flexDirection: 'row',
    gap: Spacing.medium,
  },
  planCard: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  planTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  planPrice: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  durationRow: {
    flexDirection: 'row',
    gap: Spacing.medium,
  },
  durationOption: {
    flex: 1,
    minHeight: Spacing.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    borderRadius: Spacing.radiusCard,
    borderWidth: Spacing.hairline,
  },
  durationTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  activeText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
    marginTop: Spacing.extraSmall,
  },
});
