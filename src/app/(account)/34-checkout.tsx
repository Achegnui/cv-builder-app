import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader, TextField } from '@/components';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

type PaymentMethod = 'Mobile money' | 'Card';

export default function CheckoutScreen() {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Mobile money');
  const [mobileNumber, setMobileNumber] = useState('');
  const updateExportSettings = useCvBuilderStore((state) => state.updateExportSettings);

  const completeFakePayment = () => {
    updateExportSettings({ exportsUnlocked: true });
    router.replace('/(export)/22-receipt');
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader
        onBack={() => router.back()}
        subtitle="One-time pass: US$4.99 (demo)"
        title="Pay"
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
            <Card style={[styles.methodCard, selected && styles.selectedMethod]}>
              <AppText style={styles.methodTitle}>{method}</AppText>
              <AppText style={styles.methodDescription}>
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
      <View style={styles.actions}>
        <AppText style={styles.disclaimer}>Demo checkout only. No payment will be processed.</AppText>
        <Button label="Complete demo checkout" onPress={completeFakePayment} />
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
  methodCard: {
    borderColor: Colors.cardBorder,
  },
  selectedMethod: {
    borderColor: Colors.primary,
    borderWidth: Spacing.hairline * 2,
  },
  methodTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  methodDescription: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    gap: Spacing.sectionGap,
    marginTop: 'auto',
  },
  disclaimer: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
});
