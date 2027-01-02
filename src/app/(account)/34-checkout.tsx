import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader, TextField, useTranslate } from '@/components';
import { Fonts, Spacing, useTheme } from '@/theme';
import { fapshiPaymentProvider } from '@/features/payments/provider';
import { getProPlan, type ProPlanId } from '@/config/pricing';

type PaymentMethod = 'Mobile money' | 'Card';

const PAYMENT_ERROR_TEXTS: Record<string, string> = {
  bad_phone: 'Please enter a valid Cameroon phone number (e.g. 6XXXXXXXX).',
  limit_reached: 'Payment request limit reached. Please try again later.',
  payment_refused: 'Payment request was refused. Please try again.',
  already_active: 'You already have an active pass.',
  Unauthorized: 'Please log in to make a payment.',
  failed: 'Payment could not be started. Please try again.',
};

export default function CheckoutScreen() {
  const { colors } = useTheme();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Mobile money');
  const [mobileNumber, setMobileNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState('');
  const t = useTranslate();
  const { plan } = useLocalSearchParams<{ plan?: string }>();
  const selectedPlan = getProPlan(plan);
  const planId = (plan === 'pro90' ? 'pro90' : 'pro30') as ProPlanId;

  const handleStartPayment = async () => {
    setErrorText('');
    setLoading(true);
    try {
      const { reference } = await fapshiPaymentProvider.startPayment({ phone: mobileNumber, plan: planId });
      router.replace({
        pathname: '/(account)/52-waiting' as any,
        params: { reference, phone: mobileNumber, plan: planId },
      });
    } catch (err: any) {
      const code = err?.message || 'failed';
      const msg = PAYMENT_ERROR_TEXTS[code] ?? PAYMENT_ERROR_TEXTS.failed;
      setErrorText(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader
        onBack={() => router.back()}
        subtitle={`Pro ${selectedPlan.days} days — ${selectedPlan.priceXaf.toLocaleString()} XAF`}
        title={`Checkout — ${planId}`}
      />
      {(['Mobile money', 'Card'] as const).map((method) => {
        const selected = paymentMethod === method;
        return (
          <Pressable
            key={method}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => setPaymentMethod(method)}
            style={styles.methodTarget}>
            <Card style={[styles.methodCard, { borderColor: colors.cardBorder }, selected && { borderColor: colors.primary, borderWidth: Spacing.hairline * 2 }]}>
              <AppText style={[styles.methodTitle, { color: colors.ink }]}>{method}</AppText>
              <AppText style={[styles.methodDescription, { color: colors.mutedText }]}>
                {method === 'Mobile money' ? 'Approve on your phone' : 'Visa or Mastercard'}
              </AppText>
            </Card>
          </Pressable>
        );
      })}
      {paymentMethod === 'Mobile money' ? (
        <TextField
          keyboardType="phone-pad"
          label="Mobile money number"
          onChangeText={setMobileNumber}
          placeholder="+237 ..."
          value={mobileNumber}
        />
      ) : null}
      {errorText ? (
        <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
          {t(errorText)}
        </AppText>
      ) : null}
      <View style={styles.actions}>
        <AppText style={[styles.disclaimer, { color: colors.mutedText }]}>Demo checkout only. No payment will be processed.</AppText>
        <AppText style={[styles.disclaimer, { color: colors.mutedText }]}>No automatic renewal. This Pro pass ends on its own.</AppText>
        <Button disabled={loading} label="Complete demo checkout" onPress={handleStartPayment} />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  methodTarget: {
    minHeight: Spacing.touchTarget,
  },
  methodCard: {},
  methodTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  methodDescription: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    gap: Spacing.sectionGap,
    marginTop: 'auto',
  },
  disclaimer: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
});
