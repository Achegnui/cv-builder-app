import { router } from 'expo-router';
import { BriefcaseBusiness, ChevronRight, Zap } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, DataState, EmptyState, Icon, OnboardingScreen, useAppTourTarget, useTranslate } from '@/components';
import { getDoctorFindings } from '@/features/profile/doctor';
import { getJobFitMatches, getJobFitScore } from '@/features/jobfit/matching';
import { getGreeting } from '@/lib/greeting';
import { useCvBuilderStore } from '@/store/cv-builder';
import { useCvs, useProfile, useVault, useJobs, useSession, useEntitlement } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function DashboardScreen() {
  const { colors } = useTheme();
  const healthRef = useAppTourTarget(0);
  const { cvs, loading, error, refetch } = useCvs();
  const cvsCount = cvs.length;
  const healthScore = useCvBuilderStore((state) => state.cvHealthScore);
  const { profile, loading: profileLoading, error: profileError, refetch: profileRefetch } = useProfile();
  const { vaultFacts } = useVault();
  const { jobs, activeJobId, activeJob } = useJobs();
  const savedJob = activeJob;
  const { user } = useSession();
  const { isActive, daysLeft, expiresAt } = useEntitlement();
  const expiryDate = expiresAt ? new Date(expiresAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) : null;
  const userName = user?.name;
  const findings = getDoctorFindings(profile);
  const t = useTranslate();

  const matches = useMemo(
    () => getJobFitMatches(savedJob ? savedJob.text : '', profile, vaultFacts),
    [savedJob, profile, vaultFacts],
  );
  const score = getJobFitScore(matches);

  return (
    <DataState loading={loading || profileLoading} error={error || profileError} onRetry={() => { void refetch(); void profileRefetch(); }}>
      <OnboardingScreen>
      <View style={styles.heading}>
        <AppText style={[styles.greeting, { color: colors.mutedText }]}>{getGreeting(userName, new Date())}</AppText>
        <AppText style={[styles.title, { color: colors.ink }]}>Your CV health</AppText>
      </View>

      {isActive && daysLeft <= 7 ? (
        <Card>
          <View style={styles.healthRow}>
            <View style={styles.healthCopy}>
              <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Your Pro plan expires soon</AppText>
              <AppText style={[styles.mutedText, { color: colors.mutedText }]}>{`Active until ${expiryDate}`}</AppText>
            </View>
            <Button label="Renew" onPress={() => router.navigate('/(account)/33-pricing')} />
          </View>
        </Card>
      ) : null}

      <Pressable
        ref={healthRef}
        accessibilityRole="button"
        accessibilityLabel={t('Open CV Doctor')}
        onPress={() => router.navigate('/(doctor)/23-doctor')}
        style={styles.healthPressable}>
        <Card style={styles.healthCard}>
          <View style={styles.healthRow}>
            <View style={styles.healthCopy}>
              <AppText style={[styles.healthScore, { color: colors.ink }]}>{healthScore}</AppText>
              <AppText style={[styles.mutedText, { color: colors.mutedText }]}>out of 100. Tap to see why.</AppText>
            </View>
            <Icon icon={ChevronRight} color={colors.mutedText} />
          </View>
        </Card>
      </Pressable>

      <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{`${findings.length} issues to fix`}</AppText>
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
                    finding.kind === 'mixed-date-formats' ? colors.warningText : colors.alertAccent,
                },
              ]}
            />
            <View style={styles.issueCopy}>
              <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{finding.title}</AppText>
              <AppText style={[styles.mutedText, { color: colors.mutedText }]}>{finding.summary}</AppText>
            </View>
            <Icon icon={ChevronRight} color={colors.mutedText} />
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
        accessibilityLabel={t('Open job tracker')}
        onPress={() => router.push('/(jobfit)/56-job-tracker' as any)}
        style={styles.actionPressable}>
        <Card style={styles.actionCard}>
          <View style={styles.actionRow}>
            <Icon icon={BriefcaseBusiness} color={colors.primary} />
            <View style={styles.actionCopy}>
              <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{t('Job tracker')}</AppText>
              <AppText style={[styles.mutedText, { color: colors.mutedText }]}>
                {`${jobs.length} ${t('saved jobs')}`}
              </AppText>
            </View>
            <Icon icon={ChevronRight} color={colors.mutedText} />
          </View>
        </Card>
      </Pressable>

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
            <Icon icon={Zap} color={colors.primary} />
            <View style={styles.actionCopy}>
              <AppText style={[styles.sectionTitle, { color: colors.ink }]}>
                {savedJob ? 'Compare with a job' : 'Paste a job posting'}
              </AppText>
              <AppText style={[styles.mutedText, { color: colors.mutedText }]}>
                {savedJob
                  ? `${savedJob.title}: ${score}% match (honest estimate)`
                  : 'See matches and gaps'}
              </AppText>
            </View>
            <Icon icon={ChevronRight} color={colors.mutedText} />
          </View>
        </Card>
      </Pressable>
    </OnboardingScreen>
    </DataState>
  );
}


const styles = StyleSheet.create({
  heading: {
    gap: Spacing.extraSmall,
  },
  greeting: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  title: {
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
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  mutedText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  sectionTitle: {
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

