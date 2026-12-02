import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, OnboardingScreen, TextField } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const continueToHome = () => {
    router.replace('/(tabs)/home');
  };

  return (
    <OnboardingScreen>
      <AppText style={styles.title}>Create your account</AppText>

      <TextField
        autoCapitalize="none"
        keyboardType="email-address"
        label="Email"
        onChangeText={setEmail}
        placeholder="you@example.com"
        value={email}
      />

      <View>
        <TextField
          autoCapitalize="none"
          label="Password"
          onChangeText={setPassword}
          placeholder="At least 8 characters"
          secureTextEntry
          value={password}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/(welcome)/05-reset')}
          style={styles.resetLink}>
          <AppText style={styles.resetText}>Forgot password?</AppText>
        </Pressable>
      </View>

      <Button label="Sign up" onPress={continueToHome} />
      <AppText style={styles.divider}>or</AppText>
      <Button
        label="Continue with phone number"
        variant="ghost"
        onPress={continueToHome}
      />

      <View style={styles.footer}>
        <AppText style={styles.privacy}>
          We never store your CV text in logs.
        </AppText>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    lineHeight: Fonts.size.screenTitle + Spacing.small,
    marginTop: Spacing.sectionGap,
    marginBottom: Spacing.small,
  },
  resetLink: {
    minHeight: Spacing.touchTarget,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  resetText: {
    color: Colors.primary,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
  },
  divider: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.label,
    textAlign: 'center',
  },
  footer: {
    marginTop: 'auto',
    paddingTop: Spacing.large,
  },
  privacy: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.label,
    textAlign: 'center',
  },
});
