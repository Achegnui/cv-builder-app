import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';
import { router } from 'expo-router';
import { FileText } from 'lucide-react-native';

import { ErrorState, Icon, useTranslate } from '@/components';
import { useSession, useAuthActions } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function SplashScreen() {
  const { colors } = useTheme();
  const t = useTranslate();
  const { isLoggedIn, hasCompletedProfileSetup, hasHydrated, hydrationError } = useSession();
  const { rehydrate } = useAuthActions();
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
          rehydrate();
        }}
      />
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.primary }]}>
      <View style={styles.brand}>
        <Icon
          accessibilityLabel={t('CV Builder document logo')}
          icon={FileText}
          color={colors.cardSurface}
          size={Spacing.iconSize * 3}
          strokeWidth={Spacing.iconStrokeWidth - Spacing.hairline / 2}
        />
        <AppText style={[styles.title, { color: colors.cardSurface }]}>CV Builder</AppText>
        <AppText style={[styles.subtitle, { color: colors.mint }]}>Honest CVs for any country</AppText>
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
  },
  brand: {
    alignItems: 'center',
    gap: Spacing.sectionGap,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  subtitle: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    textAlign: 'center',
  },
});

