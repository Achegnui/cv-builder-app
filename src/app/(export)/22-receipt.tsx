import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Icon, OnboardingScreen } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

import { PASS_PRICE_XAF } from '@/config/pricing';
import { useEntitlement } from '@/data/hooks';

export default function ReceiptScreen() {
  const { entitlement } = useEntitlement();
  const formattedPrice = `${PASS_PRICE_XAF.toLocaleString()} XAF`;
  const expiresAt = entitlement?.expiresAt ? new Date(entitlement.expiresAt) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const dateString = expiresAt.toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
  const reference = entitlement?.reference ?? 'MOMO-XXXXXX';

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <View style={styles.checkCircle}>
        <Icon color={Colors.darkTealText} icon={Check} size={Spacing.large} />
      </View>
      <AppText style={styles.title}>Your pass is active</AppText>
      <AppText style={styles.message}>
        {`Valid until ${dateString}. It ends on its own.`}
      </AppText>
      <Card>
        <View style={styles.receiptRow}>
          <AppText style={styles.receiptTitle}>30-day pass</AppText>
          <AppText style={styles.receiptTitle} translate={false}>{formattedPrice}</AppText>
        </View>
        <AppText style={styles.description} translate={false}>
          {`Paid with mobile money. Reference [${reference}].`}
        </AppText>
      </Card>
      <View style={styles.actions}>
        <Button
          label="Download CV"
          onPress={() => router.replace('/(export)/21-export')}
        />
        <Button label="Back to home" onPress={() => router.replace('/(tabs)/home')} variant="ghost" />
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
    backgroundColor: Colors.successSurface,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    textAlign: 'center',
  },
  message: {
    color: Colors.mutedText,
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
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    gap: Spacing.medium,
  },
});
