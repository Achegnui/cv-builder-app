import { router, useLocalSearchParams } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Icon, OnboardingScreen, ScreenHeader, StatusTag } from '@/components';
import { getDoctorFindings } from '@/features/profile/doctor';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function DoctorScreen() {
  const { colors } = useTheme();
  const { cvId } = useLocalSearchParams<{ cvId?: string }>();
  const profile = useCvBuilderStore((state) => state.profile);
  const cvs = useCvBuilderStore((state) => state.cvs);
  const cv = cvs.find((item) => item.id === cvId) ?? cvs[0];
  const findings = getDoctorFindings(profile);
  const dateIssues = findings.some(
    (finding) => finding.kind === 'invalid-dates' || finding.kind === 'overlapping-dates',
  );
  const healthScore = Math.max(100 - findings.length * 6, 0);
  const hasNoExperienceAndEducation = profile.experience.length === 0 && profile.education.length === 0;

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="CV Doctor" />

      <Card>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCopy}>
            <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{cv?.name ?? 'Your profile'}</AppText>
            {!hasNoExperienceAndEducation ? (
              <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
                {findings.length
                  ? `${findings.length} ${findings.length === 1 ? 'thing' : 'things'} to fix`
                  : 'No issues found'}
              </AppText>
            ) : null}
          </View>
          {!hasNoExperienceAndEducation ? (
            <StatusTag label={`${healthScore} / 100`} status={findings.length ? 'warning' : 'success'} />
          ) : null}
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
              <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{finding.title}</AppText>
              <AppText style={[styles.bodyText, { color: colors.mutedText }]}>{finding.summary}</AppText>
            </View>
            <Icon icon={ChevronRight} color={colors.mutedText} />
          </Card>
        </Pressable>
      ))}

      {profile.experience.length > 0 && !dateIssues ? (
        <Card style={[styles.validDates, { backgroundColor: colors.successSurface, borderColor: colors.successSurface }]}>
          <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Dates are valid</AppText>
          <AppText style={[styles.validDatesText, { color: colors.darkTealText }]}>No overlaps or impossible dates</AppText>
        </Card>
      ) : null}

      {!findings.length ? (
        <Card>
          <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Your profile looks good</AppText>
          <AppText style={[styles.bodyText, { color: colors.mutedText }]}>Add experience and education to check them for common issues.</AppText>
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
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  bodyText: {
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
  validDates: {},
  validDatesText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
