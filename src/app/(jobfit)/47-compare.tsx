import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Button, Card, EmptyState, OnboardingScreen, ScreenHeader, StatusTag, useTranslate } from '@/components';
import { getJobFitMatches, getJobFitScore } from '@/features/jobfit/matching';
import { useCvBuilderStore } from '@/store/cv-builder';
import { useJobs, useProfile, useVault, useCvs } from '@/data/hooks';
import { applyCvContent } from '@/features/cv/content';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function CompareScreen() {
  const { colors } = useTheme();
  const { jobs, activeJobId, activeJob } = useJobs();
  const { cvs } = useCvs();
  const jobFitCvId = useCvBuilderStore((state) => state.jobFitCvId);
  const savedJob = activeJob;
  const { profile } = useProfile();
  const { vaultFacts } = useVault();
  const cvText = useCvBuilderStore((state) => state.jobFitCvText);
  const t = useTranslate();
  const [view, setView] = useState<'side' | 'job' | 'cv'>('side');

  const selectedCv = cvs.find((c) => c.id === jobFitCvId) || cvs[0];
  const filteredProfile = useMemo(
    () => applyCvContent(profile, selectedCv?.content),
    [profile, selectedCv?.content],
  );

  const matches = useMemo(
    () => getJobFitMatches(savedJob ? savedJob.text : '', filteredProfile, vaultFacts),
    [savedJob, filteredProfile, vaultFacts],
  );
  const score = getJobFitScore(matches);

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
      <ScreenHeader onBack={() => router.back()} title="Compare with a job" />
      <Card>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <AppText style={[styles.jobTitle, { color: colors.ink }]} translate={false}>{savedJob.title}</AppText>
            <AppText style={[styles.savedJobLabel, { color: colors.mutedText }]}>Saved job</AppText>
          </View>
          <StatusTag label={`${score}% match (honest estimate)`} status={score >= 70 ? 'success' : score >= 40 ? 'warning' : 'error'} />
        </View>
      </Card>

      <View style={[styles.segmentedControl, { backgroundColor: colors.mint }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Side by side')} onPress={() => setView('side')} style={[styles.segBtn, view === 'side' && { backgroundColor: colors.primary }]}>
          <AppText style={[styles.segText, { color: colors.darkTealText }, view === 'side' && { color: colors.cardSurface }]}>Side by side</AppText>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Job only')} onPress={() => setView('job')} style={[styles.segBtn, view === 'job' && { backgroundColor: colors.primary }]}>
          <AppText style={[styles.segText, { color: colors.darkTealText }, view === 'job' && { color: colors.cardSurface }]}>Job only</AppText>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t('My CV')} onPress={() => setView('cv')} style={[styles.segBtn, view === 'cv' && { backgroundColor: colors.primary }]}>
          <AppText style={[styles.segText, { color: colors.darkTealText }, view === 'cv' && { color: colors.cardSurface }]}>My CV</AppText>
        </Pressable>
      </View>
      {view === 'side' ? (
        <>
          <View style={styles.columnsHeader}>
            <AppText style={[styles.colLabel, { color: colors.mutedText }]}>Job requires</AppText>
            <AppText style={[styles.colLabel, { color: colors.mutedText }]}>Your CV shows</AppText>
          </View>
          {matches.map((m) => {
            const st = m.strength === 'strong' ? { bg: colors.mint, color: colors.darkTealText } : m.strength === 'partial' ? { bg: colors.warningSurface, color: colors.warningText } : { bg: colors.alertSurface, color: colors.alertText };
            const ev = m.evidence.length ? m.evidence.join(', ') : 'Nothing found';
            return (
              <View key={m.keyword} style={styles.row}>
                <View style={[styles.reqCard, { backgroundColor: colors.cardSurface, borderColor: colors.cardBorder }]}><AppText style={[styles.reqText, { color: colors.ink }]} translate={false}>{m.keyword}</AppText></View>
                <View style={[styles.showCard, { backgroundColor: st.bg }]}><AppText style={[styles.showText, { color: st.color }]} translate={false}>{ev}</AppText></View>
              </View>
            );
          })}
        </>
      ) : view === 'job' ? (
        <Card><AppText style={[styles.secTitle, { color: colors.ink }]}>Job requirements</AppText><AppText style={[styles.bodyText, { color: colors.mutedText }]} translate={false}>{savedJob.text}</AppText></Card>
      ) : (
        <Card><AppText style={[styles.secTitle, { color: colors.ink }]}>My CV content</AppText><AppText style={[styles.bodyText, { color: colors.mutedText }]} translate={false}>{cvText || t('No CV text saved yet.')}</AppText></Card>
      )}

      <View style={styles.footer}>
        <Button label="Tailor my CV" onPress={() => router.push('/(jobfit)/30-before-and-after')} />
        <Pressable accessibilityRole="button" accessibilityLabel={t('Change job')} onPress={() => router.push('/(jobfit)/27-paste')} style={styles.changeBtn}>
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
  secTitle: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  footer: { marginTop: Spacing.medium, gap: Spacing.medium },
  changeBtn: { minHeight: Spacing.touchTarget, alignItems: 'center', justifyContent: 'center' },
  changeLink: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.body, textAlign: 'center' },
});

