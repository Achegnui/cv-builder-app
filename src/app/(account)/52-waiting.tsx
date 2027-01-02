import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { Fonts, Spacing, useTheme } from '@/theme';
import { getProPlan } from '@/config/pricing';
import { fapshiPaymentProvider } from '@/features/payments/provider';
import { localEntitlementRepo } from '@/data/repositories/entitlementRepo';

export default function WaitingScreen() {
  const { colors } = useTheme();
  const { reference, phone, plan } = useLocalSearchParams<{ reference?: string; phone?: string; plan?: string }>();
  const [stillWaiting, setStillWaiting] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const last4 = phone ? phone.slice(-4) : '4567';
  const selectedPlan = getProPlan(plan);
  const formattedPrice = `${selectedPlan.priceXaf.toLocaleString()} XAF`;

  const handleCheckAgain = useCallback(() => {
    setStillWaiting(false);
    setRetryCount((c) => c + 1);
  }, []);

  useEffect(() => {
    if (!reference) {
      return;
    }

    let active = true;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    const startTime = Date.now();

    const checkStatus = async () => {
      if (!active) return;

      if (Date.now() - startTime >= 180000) {
        if (active) {
          setStillWaiting(true);
        }
        return;
      }

      try {
        const status = await fapshiPaymentProvider.getStatus(reference);
        if (!active) return;

        if (status === 'success') {
          await localEntitlementRepo.getEntitlement();
          router.replace({ pathname: '/(export)/22-receipt', params: { plan: selectedPlan.id } });
          return;
        } else if (status === 'failed' || status === 'expired') {
          router.replace({
            pathname: '/(account)/53-failed' as any,
            params: { reference },
          });
          return;
        }
      } catch (error) {
        // A network error keeps waiting
      }

      if (active) {
        timerId = setTimeout(checkStatus, 5000);
      }
    };

    void checkStatus();

    return () => {
      active = false;
      if (timerId) clearTimeout(timerId);
    };
  }, [reference, retryCount]);

  const handleCancel = () => {
    router.replace('/(account)/34-checkout');
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Approve on your phone" />
      <AppText style={[styles.subtitle, { color: colors.mutedText }]}>
        {`We sent a payment request to your mobile money number ending in ${last4}.`}
      </AppText>
      <Card style={styles.stepsCard}>
        <View style={styles.stepRow}>
          <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
            <AppText style={[styles.stepNumber, { color: colors.cardSurface }]}>1</AppText>
          </View>
          <AppText style={[styles.stepText, { color: colors.ink }]}>Look for the prompt on your phone.</AppText>
        </View>
        <View style={styles.stepRow}>
          <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
            <AppText style={[styles.stepNumber, { color: colors.cardSurface }]}>2</AppText>
          </View>
          <AppText style={[styles.stepText, { color: colors.ink }]}>Enter your mobile money PIN to approve.</AppText>
        </View>
        <View style={styles.stepRow}>
          <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
            <AppText style={[styles.stepNumber, { color: colors.cardSurface }]}>3</AppText>
          </View>
          <AppText style={[styles.stepText, { color: colors.ink }]}>Come back here. This screen updates itself.</AppText>
        </View>
      </Card>
      <Card>
        <View style={styles.priceRow}>
          <AppText style={[styles.priceTitle, { color: colors.ink }]}>{`Pro ${selectedPlan.days} days — ${selectedPlan.id}`}</AppText>
          <AppText style={[styles.priceValue, { color: colors.ink }]}>{formattedPrice}</AppText>
        </View>
      </Card>
      <AppText style={[styles.waitingText, { color: colors.mutedText }]}>
        {stillWaiting ? 'Still waiting' : 'Waiting for approval. Please do not close the app.'}
      </AppText>
      <View style={styles.actions}>
        {stillWaiting ? (
          <Button label="Check again" onPress={handleCheckAgain} />
        ) : null}
        <Button label="Cancel" onPress={handleCancel} variant="ghost" />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  subtitle: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  stepsCard: {
    gap: Spacing.sectionGap,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sectionGap,
  },
  stepBadge: {
    width: Spacing.large,
    height: Spacing.large,
    borderRadius: Spacing.radiusPill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumber: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  stepText: {
    flex: 1,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  priceValue: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.body,
  },
  waitingText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  actions: {
    gap: Spacing.medium,
    marginTop: 'auto',
  },
});
