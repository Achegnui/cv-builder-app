import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight, BriefcaseBusiness } from 'lucide-react-native';

import { AppText } from '@/components/app-text';
import { Button, Card, Chip, EmptyState, Icon, OnboardingScreen, ScreenHeader, StatusTag, useTranslate } from '@/components';
import { useJobs } from '@/data/hooks';
import type { Job } from '@/store/cv-builder';
import { Fonts, Spacing, useTheme } from '@/theme';

type JobStatus = NonNullable<Job['status']>;
type Filter = 'all' | JobStatus;

const statusFilters: Filter[] = ['all', 'saved', 'applied', 'interview', 'offer', 'rejected'];

export default function JobTrackerScreen() {
  const { colors } = useTheme();
  const t = useTranslate();
  const { jobs, loading, error, setActiveJob } = useJobs();
  const [filter, setFilter] = useState<Filter>('all');
  const today = new Date().toISOString().slice(0, 10);

  const counts = {
    all: jobs.length,
    saved: jobs.filter((job) => (job.status || 'saved') === 'saved').length,
    applied: jobs.filter((job) => job.status === 'applied').length,
    interview: jobs.filter((job) => job.status === 'interview').length,
    offer: jobs.filter((job) => job.status === 'offer').length,
    rejected: jobs.filter((job) => job.status === 'rejected').length,
  };
  const visibleJobs = filter === 'all' ? jobs : jobs.filter((job) => (job.status || 'saved') === filter);

  const openJob = (job: Job) => {
    void setActiveJob(job.id);
    router.push({ pathname: '/(jobfit)/57-job-detail' as any, params: { id: job.id } });
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title={t('Job tracker')} />

      <View style={styles.countGrid}>
        {statusFilters.map((status) => (
          <Card key={status} style={styles.countCard}>
            <AppText style={[styles.countNumber, { color: colors.ink }]} translate={false}>{counts[status]}</AppText>
            <AppText style={[styles.countLabel, { color: colors.mutedText }]}>
              {status === 'all' ? t('All') : t(statusLabel(status))}
            </AppText>
          </Card>
        ))}
      </View>

      <View style={styles.filters}>
        {statusFilters.map((status) => (
          <Chip
            key={status}
            label={status === 'all' ? t('All') : t(statusLabel(status))}
            onPress={() => setFilter(status)}
            selected={filter === status}
            translate={false}
          />
        ))}
      </View>

      {loading ? (
        <AppText style={[styles.note, { color: colors.mutedText }]}>{t('Loading…')}</AppText>
      ) : error ? (
        <Card><AppText style={[styles.note, { color: colors.alertText }]}>{t('Could not load jobs. Please try again.')}</AppText></Card>
      ) : visibleJobs.length === 0 ? (
        <EmptyState
          title={t('No jobs in this status')}
          description={t('Saved jobs will appear here.')}
          action={<Button label={t('Paste a job posting')} onPress={() => router.push('/(jobfit)/27-paste')} />}
        />
      ) : (
        <View style={styles.list}>
          {visibleJobs.map((job) => {
            const status = job.status || 'saved';
            const overdue = Boolean(job.followUpOn && job.followUpOn < today && status !== 'offer' && status !== 'rejected');
            return (
              <Pressable
                key={job.id}
                accessibilityRole="button"
                accessibilityLabel={t('Open job tracker details')}
                onPress={() => openJob(job)}
                style={[styles.jobRow, { borderColor: overdue ? colors.alertAccent : colors.cardBorder, backgroundColor: colors.cardSurface }]}>
                <View style={[styles.iconBox, { backgroundColor: overdue ? colors.alertSurface : colors.mint }]}>
                  <Icon icon={BriefcaseBusiness} color={overdue ? colors.alertAccent : colors.primary} />
                </View>
                <View style={styles.jobCopy}>
                  <AppText style={[styles.jobTitle, { color: colors.ink }]} translate={false}>{job.company || job.title}</AppText>
                  {job.company ? (
                    <AppText style={[styles.jobMeta, { color: colors.mutedText }]} translate={false}>{job.title}</AppText>
                  ) : null}
                  <View style={styles.jobMetaRow}>
                    <StatusTag label={t(statusLabel(status))} status={status === 'offer' ? 'success' : status === 'rejected' ? 'error' : status === 'interview' ? 'warning' : 'neutral'} />
                    {job.followUpOn ? (
                      <AppText style={[styles.followUp, overdue ? { color: colors.alertText } : { color: colors.mutedText }]}>
                        {overdue ? t('Overdue') : t('Follow-up')}: {formatDate(job.followUpOn)}
                      </AppText>
                    ) : null}
                  </View>
                </View>
                <Icon icon={ChevronRight} color={colors.mutedText} />
              </Pressable>
            );
          })}
        </View>
      )}
    </OnboardingScreen>
  );
}

function statusLabel(status: Exclude<Filter, 'all'>) {
  if (status === 'saved') return 'Saved';
  if (status === 'applied') return 'Applied';
  if (status === 'interview') return 'Interview';
  if (status === 'offer') return 'Offer';
  return 'Rejected';
}

function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

const styles = StyleSheet.create({
  content: { gap: Spacing.sectionGap },
  countGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.small },
  countCard: { width: '31%', alignItems: 'center', padding: Spacing.small },
  countNumber: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.bigNumber },
  countLabel: { fontFamily: Fonts.family.body, fontSize: Fonts.size.small },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.small },
  list: { gap: Spacing.medium },
  jobRow: { minHeight: Spacing.touchTarget, flexDirection: 'row', alignItems: 'center', gap: Spacing.medium, borderWidth: Spacing.hairline, borderRadius: Spacing.radiusCard, padding: Spacing.medium },
  iconBox: { width: Spacing.extraLarge, height: Spacing.extraLarge, alignItems: 'center', justifyContent: 'center', borderRadius: Spacing.radiusSmall },
  jobCopy: { flex: 1, gap: Spacing.extraSmall },
  jobTitle: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  jobMeta: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  jobMetaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.small },
  followUp: { fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.small },
  note: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
});
