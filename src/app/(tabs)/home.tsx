import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { MessageCircle, Zap } from 'lucide-react-native';

import { Button, Card, EmptyState, Icon, OnboardingScreen, StatusTag } from '@/components';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function DashboardScreen() {
  const cvsCount = useCvBuilderStore((state) => state.cvs.length);
  const vaultFactsCount = useCvBuilderStore((state) => state.vaultFacts.length);
  const healthScore = useCvBuilderStore((state) => state.cvHealthScore);
  const healthIssues = useCvBuilderStore((state) => state.cvHealthIssues);

  return (
    <OnboardingScreen>
      <View style={styles.heading}>
        <AppText style={styles.greeting}>Good morning</AppText>
        <AppText style={styles.title}>Your CV health</AppText>
      </View>

      <Card>
        <View style={styles.healthRow}>
          <View>
            <AppText style={styles.healthScore}>{healthScore}</AppText>
            <AppText style={styles.mutedText}>out of 100</AppText>
          </View>
          <StatusTag label={`${healthIssues.length} issues to fix`} status="warning" />
        </View>
      </Card>

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <AppText style={styles.statNumber}>{cvsCount}</AppText>
          <AppText style={styles.mutedText}>CVs</AppText>
        </Card>
        <Card style={styles.statCard}>
          <AppText style={styles.statNumber}>{vaultFactsCount}</AppText>
          <AppText style={styles.mutedText}>Vault facts</AppText>
        </Card>
      </View>
      {cvsCount === 0 ? (
        <EmptyState
          action={<Button label="Create a new CV" onPress={() => router.navigate('/(home)/08-new-cv')} />}
          description="Create your first CV to see it here."
          title="No CVs yet"
        />
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={() => router.navigate('/(jobfit)/27-paste')}
        style={styles.actionPressable}>
        <Card style={styles.actionCard}>
          <View style={styles.actionRow}>
            <Icon icon={Zap} color={Colors.primary} />
            <View style={styles.actionCopy}>
              <AppText style={styles.sectionTitle}>Check a job posting</AppText>
              <AppText style={styles.mutedText}>See matches and gaps</AppText>
            </View>
          </View>
        </Card>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.navigate('/(coach)/31-coach')}
        style={styles.actionPressable}>
        <Card style={styles.actionCard}>
          <View style={styles.actionRow}>
            <Icon icon={MessageCircle} color={Colors.primary} />
            <View style={styles.actionCopy}>
              <AppText style={styles.sectionTitle}>Practice an interview</AppText>
              <AppText style={styles.mutedText}>Answer scripted questions in your own words</AppText>
            </View>
          </View>
        </Card>
      </Pressable>

      {healthIssues[0] ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/(doctor)/23-doctor')}
          style={styles.actionPressable}>
          <Card>
            <AppText style={styles.sectionTitle}>Fix next</AppText>
            <AppText style={styles.mutedText}>{healthIssues[0].title}</AppText>
          </Card>
        </Pressable>
      ) : null}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: Spacing.extraSmall,
  },
  greeting: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  healthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  healthScore: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  mutedText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sectionGap,
  },
  statCard: {
    flex: 1,
  },
  statNumber: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  actionPressable: {
    borderRadius: Spacing.radiusCard,
  },
  actionCard: {
    gap: Spacing.small,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sectionGap,
  },
  actionCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  sectionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
});
