import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, OnboardingScreen, TextField } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

export default function ResetScreen() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  return (
    <OnboardingScreen>
      <View style={styles.intro}>
        <AppText style={styles.title}>Reset your password</AppText>
        <AppText style={styles.subtitle}>Enter your email and we will send a secure link.</AppText>
      </View>

      <TextField
        autoCapitalize="none"
        keyboardType="email-address"
        label="Email"
        onChangeText={setEmail}
        placeholder="you@example.com"
        value={email}
      />

      <Button
        label="Send reset link"
        onPress={() => setMessage('This local demo does not send reset emails yet.')}
      />
      {message ? <AppText style={styles.notice}>{message}</AppText> : null}

      <View style={styles.actions}>
        <Button
          label="Back to log in"
          variant="ghost"
          onPress={() => router.replace('/(welcome)/04-sign-up')}
        />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: Spacing.small,
    marginTop: Spacing.sectionGap,
    marginBottom: Spacing.small,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    lineHeight: Fonts.size.screenTitle + Spacing.small,
  },
  subtitle: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    lineHeight: Fonts.size.body + Spacing.small,
  },
  notice: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    marginTop: 'auto',
    paddingTop: Spacing.large,
  },
});
