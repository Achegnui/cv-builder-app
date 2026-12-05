import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';
import { PASS_PRICE_XAF } from '@/config/pricing';
import { mockPaymentProvider } from '@/features/payments/provider';
import { useEntitlement } from '@/data/hooks';

export default function WaitingScreen() {
  const { reference, phone } = useLocalSearchParams<{ reference?: string; phone?: string }>();
  const { grantPass } = useEntitlement();
  const [pollingError, setPollingError] = useState('');

  const last4 = phone ? phone.slice(-4) : '4567';
  const formattedPrice = `${PASS_PRICE_XAF.toLocaleString()} XAF`;

  useEffect(() => {
    if (!reference) {
      return;
    }

    let active = true;
    const interval = setInterval(async () => {
      try {
        const status = await mockPaymentProvider.getStatus(reference);
        if (!active) {
          return;
        }

        if (status === 'success') {
          clearInterval(interval);
          await grantPass(reference);
          router.replace('/(export)/22-receipt');
        } else if (status === 'failed' || status === 'expired') {
          clearInterval(interval);
          router.replace({
            pathname: '/(account)/53-failed' as any,
            params: { reference },
          });
        }
      } catch (error) {
        console.error('Error polling payment status:', error);
        if (active) {
          setPollingError('Could not check payment status. Please wait.');
        }
      }
    }, 3000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [reference, grantPass]);

  const handleCancel = () => {
    router.replace('/(account)/34-checkout');
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Approve on your phone" />
      <AppText style={styles.subtitle}>
        {`We sent a payment request to your mobile money number ending in ${last4}.`}
      </AppText>
      <Card style={styles.stepsCard}>
        <View style={styles.stepRow}>
          <View style={styles.stepBadge}>
            <AppText style={styles.stepNumber}>1</AppText>
          </View>
          <AppText style={styles.stepText}>Look for the prompt on your phone.</AppText>
        </View>
        <View style={styles.stepRow}>
          <View style={styles.stepBadge}>
            <AppText style={styles.stepNumber}>2</AppText>
          </View>
          <AppText style={styles.stepText}>Enter your mobile money PIN to approve.</AppText>
        </View>
        <View style={styles.stepRow}>
          <View style={styles.stepBadge}>
            <AppText style={styles.stepNumber}>3</AppText>
          </View>
          <AppText style={styles.stepText}>Come back here. This screen updates itself.</AppText>
        </View>
      </Card>
      <Card>
        <View style={styles.priceRow}>
          <AppText style={styles.priceTitle}>30-day pass</AppText>
          <AppText style={styles.priceValue}>{formattedPrice}</AppText>
        </View>
      </Card>
      {pollingError ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          {pollingError}
        </AppText>
      ) : null}
      <AppText style={styles.waitingText}>Waiting for approval. Please do not close the app.</AppText>
      <View style={styles.actions}>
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
    color: Colors.mutedText,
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
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumber: {
    color: Colors.cardSurface,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  stepText: {
    flex: 1,
    color: Colors.ink,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  priceValue: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.body,
  },
  waitingText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  actions: {
    marginTop: 'auto',
  },
});
