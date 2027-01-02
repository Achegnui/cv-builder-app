import { router, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Icon, OnboardingScreen } from '@/components';
import { Fonts, Spacing, useTheme } from '@/theme';

import { getProPlan } from '@/config/pricing';
import { useEntitlement } from '@/data/hooks';

export default function ReceiptScreen() {
  const { colors } = useTheme();
  const { entitlement } = useEntitlement();
  const { plan } = useLocalSearchParams<{ plan?: string }>();
  const planId = plan || entitlement?.source || 'pro30';
  const selectedPlan = getProPlan(planId);
  const formattedPrice = `${selectedPlan.priceXaf.toLocaleString()} XAF`;
  const expiresAt = entitlement?.expiresAt ? new Date(entitlement.expiresAt) : new Date(Date.now() + selectedPlan.days * 24 * 60 * 60 * 1000);
  const dateString = expiresAt.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
  const reference = entitlement?.reference ?? 'MOMO-XXXXXX';

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <View style={[styles.checkCircle, { backgroundColor: colors.successSurface }]}>
        <Icon color={colors.darkTealText} icon={Check} size={Spacing.large} />
      </View>
      <AppText style={[styles.title, { color: colors.ink }]}>Your pass is active</AppText>
      <AppText style={[styles.message, { color: colors.mutedText }]}>
        {`Valid until ${dateString}. It ends on its own.`}
      </AppText>
      <Card>
        <View style={styles.receiptRow}>
          <AppText style={[styles.receiptTitle, { color: colors.ink }]}>{`Pro ${selectedPlan.days} days — ${selectedPlan.id}`}</AppText>
          <AppText style={[styles.receiptTitle, { color: colors.ink }]} translate={false}>{formattedPrice}</AppText>
        </View>
        <AppText style={[styles.description, { color: colors.mutedText }]} translate={false}>
          {`Paid with mobile money. Reference ${reference}.`}
        </AppText>
      </Card>
      <View style={styles.actions}>
        <Button
          label="Download CV"
          onPress={() => router.replace('/(export)/21-export')}
        />
        <Button
          label="Go to My CVs"
          onPress={() => (router as any).dismissTo('/(tabs)/cvs')}
          variant="ghost"
        />
        <Button label="Back to home" onPress={() => (router as any).dismissTo('/(tabs)/home')} variant="ghost" />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
    gap: Spacing.sectionGap,
  },
  checkCircle: {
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
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.medium,
  },
  receiptTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    gap: Spacing.medium,
  },
});
