import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MessageCircle, Zap } from 'lucide-react-native';

import { Card, Icon, OnboardingScreen, StatusTag } from '@/components';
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
        <Text style={styles.greeting}>Good morning</Text>
        <Text style={styles.title}>Your CV health</Text>
      </View>

      <Card>
        <View style={styles.healthRow}>
          <View>
            <Text style={styles.healthScore}>{healthScore}</Text>
            <Text style={styles.mutedText}>out of 100</Text>
          </View>
          <StatusTag label={`${healthIssues.length} issues to fix`} status="warning" />
        </View>
      </Card>

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{cvsCount}</Text>
          <Text style={styles.mutedText}>CVs</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{vaultFactsCount}</Text>
          <Text style={styles.mutedText}>Vault facts</Text>
        </Card>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.navigate('/(jobfit)/27-paste')}
        style={styles.actionPressable}>
        <Card style={styles.actionCard}>
          <View style={styles.actionRow}>
            <Icon icon={Zap} color={Colors.primary} />
            <View style={styles.actionCopy}>
              <Text style={styles.sectionTitle}>Check a job posting</Text>
              <Text style={styles.mutedText}>See matches and gaps</Text>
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
              <Text style={styles.sectionTitle}>Practice an interview</Text>
              <Text style={styles.mutedText}>Answer scripted questions in your own words</Text>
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
            <Text style={styles.sectionTitle}>Fix next</Text>
            <Text style={styles.mutedText}>{healthIssues[0].title}</Text>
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
