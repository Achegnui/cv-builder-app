import { router } from 'expo-router';
import { ChevronRight, Zap } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, EmptyState, Icon, OnboardingScreen, useAppTourTarget, useTranslate } from '@/components';
import { getDoctorFindings } from '@/features/profile/doctor';
import { getJobFitMatches, getJobFitScore } from '@/features/jobfit/matching';
import { getGreeting } from '@/lib/greeting';
import { useAuthStore } from '@/store/auth';
import { useCvBuilderStore } from '@/store/cv-builder';
import { useCvs, useProfile } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';

export default function DashboardScreen() {
  const healthRef = useAppTourTarget(0);
  const { cvs } = useCvs();
  const cvsCount = cvs.length;
  const healthScore = useCvBuilderStore((state) => state.cvHealthScore);
  const { profile } = useProfile();
  const vaultFacts = useCvBuilderStore((state) => state.vaultFacts);
  const jobs = useCvBuilderStore((state) => state.jobs);
  const activeJobId = useCvBuilderStore((state) => state.activeJobId);
  const savedJob = useMemo(() => jobs.find((j) => j.id === activeJobId) ?? jobs[0] ?? null, [jobs, activeJobId]);
  const userName = useAuthStore((state) => state.user?.name);
  const findings = getDoctorFindings(profile);
  const t = useTranslate();

  const matches = useMemo(
    () => getJobFitMatches(savedJob ? savedJob.text : '', profile, vaultFacts),
    [savedJob, profile, vaultFacts],
  );
  const score = getJobFitScore(matches);

  return (
    <OnboardingScreen>
      <View style={styles.heading}>
        <AppText style={styles.greeting}>{getGreeting(userName, new Date())}</AppText>
        <AppText style={styles.title}>Your CV health</AppText>
      </View>

      <Pressable
        ref={healthRef}
        accessibilityRole="button"
        accessibilityLabel={t('Open CV Doctor')}
        onPress={() => router.navigate('/(doctor)/23-doctor')}
        style={styles.healthPressable}>
        <Card style={styles.healthCard}>
          <View style={styles.healthRow}>
            <View style={styles.healthCopy}>
              <AppText style={styles.healthScore}>{healthScore}</AppText>
              <AppText style={styles.mutedText}>out of 100. Tap to see why.</AppText>
            </View>
            <Icon icon={ChevronRight} color={Colors.mutedText} />
          </View>
        </Card>
      </Pressable>

      <AppText style={styles.sectionTitle}>{`${findings.length} issues to fix`}</AppText>
      {findings.map((finding) => (
        <Pressable
          key={finding.id}
          accessibilityRole="button"
          accessibilityLabel={`${t(finding.title)}. ${t(finding.summary)}. ${t('Open issue details')}`}
          onPress={() =>
            router.navigate({
              pathname: '/(doctor)/24-issue',
              params: { issueId: finding.id },
            })
          }
          style={styles.issuePressable}>
          <Card style={styles.issueCard}>
            <View
              style={[
                styles.issueIndicator,
                {
                  backgroundColor:
                    finding.kind === 'mixed-date-formats' ? Colors.warningText : Colors.alertAccent,
                },
              ]}
            />
            <View style={styles.issueCopy}>
              <AppText style={styles.sectionTitle}>{finding.title}</AppText>
              <AppText style={styles.mutedText}>{finding.summary}</AppText>
            </View>
            <Icon icon={ChevronRight} color={Colors.mutedText} />
          </Card>
        </Pressable>
      ))}

      {cvsCount === 0 ? (
        <EmptyState
          action={<Button label="Create a new CV" onPress={() => router.navigate('/(home)/08-new-cv')} />}
          description="Create your first CV to see it here."
          title="No CVs yet"
        />
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          savedJob
            ? `${t('Compare with a job')}. ${savedJob.title}, ${score}% match, honest estimate. ${t('Open comparison')}`
            : `${t('Paste a job posting')}. ${t('See matches and gaps')}`
        }
        onPress={() =>
          savedJob
            ? router.navigate('/(jobfit)/47-compare' as any)
            : router.navigate('/(jobfit)/27-paste')
        }
        style={styles.actionPressable}>
        <Card style={styles.actionCard}>
          <View style={styles.actionRow}>
            <Icon icon={Zap} color={Colors.primary} />
            <View style={styles.actionCopy}>
              <AppText style={styles.sectionTitle}>
                {savedJob ? 'Compare with a job' : 'Paste a job posting'}
              </AppText>
              <AppText style={styles.mutedText}>
                {savedJob
                  ? `${savedJob.title}: ${score}% match (honest estimate)`
                  : 'See matches and gaps'}
              </AppText>
            </View>
            <Icon icon={ChevronRight} color={Colors.mutedText} />
          </View>
        </Card>
      </Pressable>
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
  healthPressable: {
    borderRadius: Spacing.radiusCard,
  },
  healthCard: {
    minHeight: Spacing.touchTarget,
  },
  healthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  healthCopy: {
    gap: Spacing.extraSmall,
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
  sectionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  issuePressable: {
    borderRadius: Spacing.radiusCard,
    minHeight: Spacing.touchTarget,
  },
  issueCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.sectionGap,
    minHeight: Spacing.touchTarget,
  },
  issueIndicator: {
    borderRadius: Spacing.radiusPill,
    height: Spacing.small,
    width: Spacing.small,
  },
  issueCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  actionPressable: {
    borderRadius: Spacing.radiusCard,
  },
  actionCard: {
    gap: Spacing.small,
  },
  actionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.sectionGap,
  },
  actionCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
});
