import { router } from 'expo-router';
import { FileUp } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Icon, OnboardingScreen } from '@/components';
import { useAuthStore } from '@/store/auth';
import { Colors, Fonts, Spacing } from '@/theme';

export default function ImportChoiceScreen() {
  const setHasCompletedProfileSetup = useAuthStore((state) => state.setHasCompletedProfileSetup);

  const handleFinish = () => {
    setHasCompletedProfileSetup(true);
    router.replace('/(tabs)/home');
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <View style={styles.header}>
        <AppText accessibilityRole="header" style={styles.step}>
          Step 2 of 2
        </AppText>
        <AppText style={styles.title}>Import your CV</AppText>
        <AppText style={styles.subtitle}>
          Upload an existing CV or paste your text to populate your profile automatically.
        </AppText>
      </View>

      <Card style={styles.placeholderCard}>
        <View style={styles.iconBadge}>
          <Icon icon={FileUp} color={Colors.primary} size={Spacing.iconSize * 1.5} />
        </View>
        <AppText style={styles.cardTitle}>CV import is coming soon</AppText>
        <AppText style={styles.cardText}>
          You can skip for now to start building and customizing your CVs instantly.
        </AppText>
      </Card>

      <View style={styles.actions}>
        <Button label="Skip to Home" onPress={handleFinish} />
        <Button label="Back to profile setup" variant="ghost" onPress={() => router.back()} />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  header: {
    gap: Spacing.extraSmall,
    marginTop: Spacing.small,
  },
  step: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  subtitle: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  placeholderCard: {
    alignItems: 'center',
    textAlign: 'center',
    backgroundColor: Colors.mint,
    borderColor: Colors.mint,
    gap: Spacing.medium,
    paddingVertical: Spacing.extraLarge,
  },
  iconBadge: {
    width: Spacing.touchTarget * 1.2,
    height: Spacing.touchTarget * 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusCard,
    backgroundColor: Colors.cardSurface,
  },
  cardTitle: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
    textAlign: 'center',
  },
  cardText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  actions: {
    gap: Spacing.medium,
    marginTop: 'auto',
    paddingBottom: Spacing.large,
  },
});