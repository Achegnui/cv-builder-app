import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button, Card, Chip, OnboardingScreen, ScreenHeader, TextField, useTranslate } from '@/components';
import { useJobs } from '@/data/hooks';
import type { Job } from '@/store/cv-builder';
import { Fonts, Spacing, useTheme } from '@/theme';

type JobStatus = NonNullable<Job['status']>;
const statuses: JobStatus[] = ['saved', 'applied', 'interview', 'offer', 'rejected'];

export default function JobDetailScreen() {
  const { colors } = useTheme();
  const t = useTranslate();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { jobs, updateJob, removeJob, setActiveJob } = useJobs();
  const job = jobs.find((item) => item.id === id);

  const [company, setCompany] = useState(job?.company || '');
  const [status, setStatus] = useState<JobStatus>(job?.status || 'saved');
  const [appliedOn, setAppliedOn] = useState(job?.appliedOn || '');
  const [followUpOn, setFollowUpOn] = useState(job?.followUpOn || '');
  const [notes, setNotes] = useState(job?.notes || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (!job) return;
    setCompany(job.company || '');
    setStatus(job.status || 'saved');
    setAppliedOn(job.appliedOn || '');
    setFollowUpOn(job.followUpOn || '');
    setNotes(job.notes || '');
  }, [job?.id]);

  if (!job) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title={t('Job details')} />
        <Card><AppText style={[styles.body, { color: colors.mutedText }]}>{t('Job not found.')}</AppText></Card>
      </OnboardingScreen>
    );
  }

  const validDate = (value: string) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value);

  const save = async () => {
    if (company.length > 120) {
      setError(t('Company name must be 120 characters or fewer.'));
      return;
    }
    if (!validDate(appliedOn) || !validDate(followUpOn)) {
      setError(t('Enter dates as YYYY-MM-DD.'));
      return;
    }
    setSaving(true);
    setError('');
    try {
      const today = new Date().toISOString().slice(0, 10);
      await updateJob(job.id, {
        company,
        status,
        appliedOn: status === 'applied' ? (appliedOn || today) : appliedOn,
        followUpOn: followUpOn || null,
        notes,
      });
      await setActiveJob(job.id);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not update job.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    setError('');
    try {
      await removeJob(job.id);
      setDeleteOpen(false);
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not delete job.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title={t('Job details')} />
      <Card>
        <AppText style={[styles.jobTitle, { color: colors.ink }]} translate={false}>{job.title}</AppText>
        {job.text ? <AppText style={[styles.body, { color: colors.mutedText }]} translate={false} numberOfLines={4}>{job.text}</AppText> : null}
      </Card>

      <TextField label={t('Company')} maxLength={120} onChangeText={setCompany} value={company} />

      <View>
        <AppText style={[styles.label, { color: colors.ink }]}>{t('Status')}</AppText>
        <View style={styles.statuses}>
          {statuses.map((item) => (
            <Chip key={item} label={statusLabel(item)} selected={status === item} onPress={() => setStatus(item)} />
          ))}
        </View>
      </View>

      <TextField label={t('Applied on')} placeholder="YYYY-MM-DD" onChangeText={setAppliedOn} value={appliedOn} />
      <TextField label={t('Follow-up on')} placeholder="YYYY-MM-DD" onChangeText={setFollowUpOn} value={followUpOn} />
      <TextField label={t('Notes')} maxLength={2000} multiline onChangeText={setNotes} style={styles.notesInput} textAlignVertical="top" value={notes} />

      {error ? <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>{error}</AppText> : null}

      <View style={styles.actions}>
        <Button disabled={saving} label={saving ? t('Saving…') : t('Save')} onPress={save} />
        <Button label={t('Match report')} onPress={() => {
          void setActiveJob(job.id);
          router.push('/(jobfit)/28-gap-report');
        }} variant="ghost" />
        <Button label={t('Cover letter')} onPress={() => {
          void setActiveJob(job.id);
          router.push({ pathname: '/(coach)/55-cover-letter-editor' as any, params: { jobId: job.id } });
        }} variant="ghost" />
        <Button label={t('Delete job')} onPress={() => setDeleteOpen(true)} variant="ghost" />
      </View>

      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setDeleteOpen(false)}
        transparent
        visible={deleteOpen}>
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={styles.confirmation}>
            <AppText accessibilityRole="header" style={[styles.jobTitle, { color: colors.ink }]}>{t('Delete job?')}</AppText>
            <AppText style={[styles.body, { color: colors.mutedText }]}>{t('This deletes the saved job and its tracking details.')}</AppText>
            {saving ? <ActivityIndicator color={colors.primary} /> : null}
            <Button disabled={saving} label={t('Cancel')} onPress={() => setDeleteOpen(false)} variant="ghost" />
            <Button disabled={saving} label={t('Delete')} onPress={remove} />
          </Card>
        </View>
      </Modal>
    </OnboardingScreen>
  );
}

function statusLabel(status: JobStatus) {
  if (status === 'saved') return 'Saved';
  if (status === 'applied') return 'Applied';
  if (status === 'interview') return 'Interview';
  if (status === 'offer') return 'Offer';
  return 'Rejected';
}

const styles = StyleSheet.create({
  content: { gap: Spacing.sectionGap },
  jobTitle: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  body: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  label: { fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.label, marginBottom: Spacing.extraSmall },
  statuses: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.small },
  notesInput: { minHeight: Spacing.inputHeight * 3, paddingTop: Spacing.medium },
  error: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  actions: { gap: Spacing.small },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: Spacing.screenPadding },
  confirmation: { width: '100%', gap: Spacing.sectionGap },
});
