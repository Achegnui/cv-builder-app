import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';
import { router } from 'expo-router';
import { FileText } from 'lucide-react-native';

import { ErrorState, Icon, useTranslate } from '@/components';
import { useAuthStore } from '@/store/auth';
import { Colors, Fonts, Spacing } from '@/theme';

export default function SplashScreen() {
  const t = useTranslate();
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const hasCompletedProfileSetup = useAuthStore((state) => state.hasCompletedProfileSetup);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const hydrationError = useAuthStore((state) => state.hydrationError);
  const [minimumDelayComplete, setMinimumDelayComplete] = useState(false);
  const didNavigate = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinimumDelayComplete(true), 1400);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!minimumDelayComplete || !hasHydrated || hydrationError || didNavigate.current) {
      return;
    }

    didNavigate.current = true;
    router.replace(
      isLoggedIn
        ? hasCompletedProfileSetup
          ? '/(tabs)/home'
          : ('/(welcome)/43-profile-setup' as any)
        : '/(welcome)/02-welcome',
    );
  }, [hasCompletedProfileSetup, hasHydrated, hydrationError, isLoggedIn, minimumDelayComplete]);

  if (hydrationError) {
    return (
      <ErrorState
        description="Your saved account could not be loaded. Please try again."
        onRetry={() => {
          useAuthStore.setState({ hasHydrated: false, hydrationError: false });
          void useAuthStore.persist.rehydrate();
        }}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.brand}>
        <Icon
          accessibilityLabel={t('CV Builder document logo')}
          icon={FileText}
          color={Colors.cardSurface}
          size={Spacing.iconSize * 3}
          strokeWidth={Spacing.iconStrokeWidth - Spacing.hairline / 2}
        />
        <AppText style={styles.title}>CV Builder</AppText>
        <AppText style={styles.subtitle}>Honest CVs for any country</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sectionGap,
    paddingHorizontal: Spacing.screenPadding,
    backgroundColor: Colors.primary,
  },
  brand: {
    alignItems: 'center',
    gap: Spacing.sectionGap,
  },
  title: {
    color: Colors.cardSurface,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  subtitle: {
    color: Colors.mint,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    textAlign: 'center',
  },
});
