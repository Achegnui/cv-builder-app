import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Icon, OnboardingScreen } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

export default function ReceiptScreen() {
  const [downloadMessage, setDownloadMessage] = useState('');

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <View style={styles.checkCircle}>
        <Icon color={Colors.darkTealText} icon={Check} size={Spacing.large} />
      </View>
      <AppText style={styles.title}>Payment confirmed</AppText>
      <AppText style={styles.message}>Your export is unlocked. A receipt was sent to your email.</AppText>
      <Card>
        <View style={styles.receiptRow}>
          <AppText style={styles.receiptTitle}>One-time pass</AppText>
          <AppText style={styles.receiptTitle}>[YOUR PRICE]</AppText>
        </View>
        <AppText style={styles.description}>No auto-renewal. Paid with mobile money.</AppText>
      </Card>
      <View style={styles.actions}>
        <Button
          label="Download CV"
          onPress={() => setDownloadMessage('CV downloads are coming soon.')}
        />
        {downloadMessage ? <AppText style={styles.message}>{downloadMessage}</AppText> : null}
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
