import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Button, Card, EmptyState, OnboardingScreen, ScreenHeader, StatusTag, useTranslate } from '@/components';
import { useJobMatch, type JobFitMatch } from '@/features/jobfit/matching';
import { useCvBuilderStore } from '@/store/cv-builder';
import { useJobs, useProfile, useVault, useCvs } from '@/data/hooks';
import { applyCvContent } from '@/features/cv/content';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function CompareScreen() {
  const { colors } = useTheme();
  const { activeJob } = useJobs();
  const { cvs } = useCvs();
  const jobFitCvId = useCvBuilderStore((state) => state.jobFitCvId);
  const setJobFitCvId = useCvBuilderStore((state) => state.setJobFitCvId);
  const savedJob = activeJob;
  const { profile } = useProfile();
  const { vaultFacts } = useVault();
  const cvText = useCvBuilderStore((state) => state.jobFitCvText);
  const t = useTranslate();
  const [view, setView] = useState<'side' | 'job' | 'cv'>('side');

  const selectedCvId = jobFitCvId || cvs[0]?.id || '';
  const selectedCv = cvs.find((c) => c.id === selectedCvId) || cvs[0];
  const filteredProfile = useMemo(
    () => applyCvContent(profile, selectedCv?.content),
    [profile, selectedCv?.content],
  );

  const hasRealDescription = Boolean(
    savedJob?.text &&
    savedJob.text.trim().length > 0 &&
    savedJob.text.trim() !== (savedJob.title || '').trim()
  );

  const { matches, score, estimateLabel, status, retry } = useJobMatch(
    hasRealDescription ? savedJob.text : '',
    filteredProfile,
    vaultFacts
  );

  const hasSameContent = useMemo(() => {
    if (cvs.length <= 1) return false;
    const currentContentJson = JSON.stringify(selectedCv?.content || {});
    return cvs.every((cv) => JSON.stringify(cv.content || {}) === currentContentJson);
  }, [cvs, selectedCv]);

  if (!savedJob) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title="Compare with a job" />
        <EmptyState
          action={<Button label="Paste a job posting" onPress={() => router.replace('/(jobfit)/27-paste')} />}
          description="Paste a job posting to see your side-by-side comparison."
          title="No saved job"
        />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title={t('Compare with a job')} />
      <Button
        label={t('Open job tracker')}
        onPress={() => router.push('/(jobfit)/56-job-tracker' as any)}
        variant="ghost"
      />
      <Card>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <AppText style={[styles.jobTitle, { color: colors.ink }]} translate={false}>{savedJob.title}</AppText>
            <AppText style={[styles.savedJobLabel, { color: colors.mutedText }]}>{t('Saved job')}</AppText>
          </View>
          {hasRealDescription ? (
            <StatusTag label={`${score}% match (${t(estimateLabel)})`} status={score >= 70 ? 'success' : score >= 40 ? 'warning' : 'error'} />
          ) : null}
        </View>
        {status === 'error' ? (
          <Button label={t('Retry')} onPress={retry} variant="ghost" />
        ) : null}
      </Card>

      <Card>
        <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{t('Select CV')}</AppText>
        <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
          {selectedCv ? `${t('Using CV:')} ${selectedCv.name}` : t('No CV selected')}
        </AppText>
        <View style={styles.cvPickerRow}>
          {cvs.map((cv) => {
            const isSelected = (selectedCv?.id ?? selectedCvId) === cv.id;
            return (
              <Pressable
                key={cv.id}
                onPress={() => setJobFitCvId(cv.id)}
                style={[
                  styles.cvChip,
                  { backgroundColor: colors.pageBackground, borderColor: colors.cardBorder },
                  isSelected && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}>
                <AppText style={[
                  styles.cvChipText,
                  { color: colors.ink },
                  isSelected && { color: colors.cardSurface, fontFamily: Fonts.family.bodySemibold },
                ]}>
                  {cv.name}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {hasSameContent ? (
          <AppText style={[styles.noteText, { color: colors.mutedText }]}>
            {t('Your CVs have the same content. Use Choose content to make them differ.')}
          </AppText>
        ) : null}
      </Card>

      {!hasRealDescription ? (
        <Card>
          <AppText style={[styles.bodyText, { color: colors.mutedText }]}>{t('Add the job description to compare')}</AppText>
          <Button label={t('Edit job')} onPress={() => (router as any).dismissTo('/(jobfit)/27-paste')} />
        </Card>
      ) : (
        <>
          <View style={[styles.segmentedControl, { backgroundColor: colors.mint }]}>
            <Pressable accessibilityRole="button" accessibilityLabel={t('Side by side')} onPress={() => setView('side')} style={[styles.segBtn, view === 'side' && { backgroundColor: colors.primary }]}>
              <AppText style={[styles.segText, { color: colors.darkTealText }, view === 'side' && { color: colors.cardSurface }]}>{t('Side by side')}</AppText>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t('Job only')} onPress={() => setView('job')} style={[styles.segBtn, view === 'job' && { backgroundColor: colors.primary }]}>
              <AppText style={[styles.segText, { color: colors.darkTealText }, view === 'job' && { color: colors.cardSurface }]}>{t('Job only')}</AppText>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t('My CV')} onPress={() => setView('cv')} style={[styles.segBtn, view === 'cv' && { backgroundColor: colors.primary }]}>
              <AppText style={[styles.segText, { color: colors.darkTealText }, view === 'cv' && { color: colors.cardSurface }]}>{t('My CV')}</AppText>
            </Pressable>
          </View>
          {view === 'side' ? (
            <>
              <View style={styles.columnsHeader}>
                <AppText style={[styles.colLabel, { color: colors.mutedText }]}>{t('Job requires')}</AppText>
                <AppText style={[styles.colLabel, { color: colors.mutedText }]}>{t('Your CV shows')}</AppText>
              </View>
              {matches.map((m: JobFitMatch) => {
                const st = m.strength === 'strong' ? { bg: colors.mint, color: colors.darkTealText } : m.strength === 'partial' ? { bg: colors.warningSurface, color: colors.warningText } : { bg: colors.alertSurface, color: colors.alertText };
                const ev = m.evidence.length ? m.evidence.join(', ') : t('Nothing found');
                return (
                  <View key={m.keyword} style={styles.row}>
                    <View style={[styles.reqCard, { backgroundColor: colors.cardSurface, borderColor: colors.cardBorder }]}><AppText style={[styles.reqText, { color: colors.ink }]} translate={false}>{m.keyword}</AppText></View>
                    <View style={[styles.showCard, { backgroundColor: st.bg }]}><AppText style={[styles.showText, { color: st.color }]} translate={false}>{ev}</AppText></View>
                  </View>
                );
              })}
            </>
          ) : view === 'job' ? (
            <Card><AppText style={[styles.sectionTitle, { color: colors.ink }]}>{t('Job requirements')}</AppText><AppText style={[styles.bodyText, { color: colors.mutedText }]} translate={false}>{savedJob.text}</AppText></Card>
          ) : (
            <Card><AppText style={[styles.sectionTitle, { color: colors.ink }]}>{t('My CV content')}</AppText><AppText style={[styles.bodyText, { color: colors.mutedText }]} translate={false}>{cvText || t('No CV text saved yet.')}</AppText></Card>
          )}
        </>
      )}

      <View style={styles.footer}>
        <Button label="Tailor my CV" onPress={() => router.replace('/(jobfit)/30-before-and-after')} />
        <Pressable accessibilityRole="button" accessibilityLabel={t('Change job')} onPress={() => (router as any).dismissTo('/(jobfit)/27-paste')} style={styles.changeBtn}>
          <AppText style={[styles.changeLink, { color: colors.primary }]}>Change job</AppText>
        </Pressable>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.sectionGap },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.medium },
  headerCopy: { flex: 1, gap: Spacing.extraSmall },
  jobTitle: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  savedJobLabel: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  segmentedControl: { flexDirection: 'row', borderRadius: Spacing.radiusPill, padding: Spacing.extraSmall },
  segBtn: { flex: 1, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: Spacing.radiusPill },
  segText: { fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.small },
  columnsHeader: { flexDirection: 'row', gap: Spacing.small },
  colLabel: { flex: 1, fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.small, letterSpacing: 0.06, textTransform: 'uppercase' },
  row: { flexDirection: 'row', gap: Spacing.small, minHeight: Spacing.touchTarget },
  reqCard: { flex: 1, borderWidth: 1, borderRadius: Spacing.radiusCard, padding: Spacing.medium, justifyContent: 'center' },
  reqText: { fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.bodySmall },
  showCard: { flex: 1, borderRadius: Spacing.radiusCard, padding: Spacing.medium, justifyContent: 'center' },
  showText: { fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.bodySmall },
  bodyText: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  sectionTitle: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  cvPickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.small, marginTop: Spacing.small },
  cvChip: { paddingHorizontal: Spacing.medium, paddingVertical: Spacing.small, borderRadius: Spacing.radiusPill, borderWidth: 1 },
  cvChipText: { fontFamily: Fonts.family.body, fontSize: Fonts.size.small },
  noteText: { fontFamily: Fonts.family.body, fontSize: Fonts.size.small, fontStyle: 'italic', marginTop: Spacing.small },
  footer: { marginTop: Spacing.medium, gap: Spacing.medium },
  changeBtn: { minHeight: Spacing.touchTarget, alignItems: 'center', justifyContent: 'center' },
  changeLink: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.body, textAlign: 'center' },
});

