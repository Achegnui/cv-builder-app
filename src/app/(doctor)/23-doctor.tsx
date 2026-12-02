import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Icon, OnboardingScreen, ScreenHeader, StatusTag } from '@/components';
import { getDoctorFindings } from '@/features/profile/doctor';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function DoctorScreen() {
  const profile = useCvBuilderStore((state) => state.profile);
  const cvs = useCvBuilderStore((state) => state.cvs);
  const findings = getDoctorFindings(profile);
  const dateIssues = findings.some(
    (finding) => finding.kind === 'invalid-dates' || finding.kind === 'overlapping-dates',
  );
  const healthScore = Math.max(100 - findings.length * 6, 0);

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="CV Doctor" />

      <Card>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCopy}>
            <Text style={styles.sectionTitle}>{cvs[0]?.title ?? 'Your profile'}</Text>
            <Text style={styles.bodyText}>
              {findings.length
                ? `${findings.length} ${findings.length === 1 ? 'thing' : 'things'} to fix`
                : 'No issues found'}
            </Text>
          </View>
          <StatusTag label={`${healthScore} / 100`} status={findings.length ? 'warning' : 'success'} />
        </View>
      </Card>

      {findings.map((finding) => (
        <Pressable
          key={finding.id}
          accessibilityRole="button"
          onPress={() =>
            router.navigate({
              pathname: '/(doctor)/24-issue',
              params: { issueId: finding.id },
            })
          }
          style={styles.findingPressable}>
          <Card style={styles.findingCard}>
            <View style={styles.findingCopy}>
              <StatusTag
                label={finding.kind === 'mixed-date-formats' ? 'Review' : 'Needs a fix'}
                status={finding.kind === 'mixed-date-formats' ? 'warning' : 'error'}
              />
              <Text style={styles.sectionTitle}>{finding.title}</Text>
              <Text style={styles.bodyText}>{finding.summary}</Text>
            </View>
            <Icon icon={ChevronRight} color={Colors.mutedText} />
          </Card>
        </Pressable>
      ))}

      {profile.experience.length > 0 && !dateIssues ? (
        <Card style={styles.validDates}>
          <Text style={styles.sectionTitle}>Dates are valid</Text>
          <Text style={styles.validDatesText}>No overlaps or impossible dates</Text>
        </Card>
      ) : null}

      {!findings.length ? (
        <Card>
          <Text style={styles.sectionTitle}>Your profile looks good</Text>
          <Text style={styles.bodyText}>Add experience and education to check them for common issues.</Text>
        </Card>
      ) : null}

      <Button label="Open Evidence Vault" onPress={() => router.navigate('/(tabs)/vault')} variant="ghost" />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
  },
  summaryCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  sectionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  bodyText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  findingPressable: {
    borderRadius: Spacing.radiusCard,
  },
  findingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
  },
  findingCopy: {
    flex: 1,
    alignItems: 'flex-start',
    gap: Spacing.small,
  },
  validDates: {
    backgroundColor: Colors.successSurface,
    borderColor: Colors.successSurface,
  },
  validDatesText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
