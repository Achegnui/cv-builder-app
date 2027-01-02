import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader, StatusTag, useTranslate } from '@/components';
import { useJobMatch, type JobFitMatch } from '@/features/jobfit/matching';
import { useJobs, useProfile, useVault, useCvs } from '@/data/hooks';
import { useCvBuilderStore } from '@/store/cv-builder';
import { applyCvContent } from '@/features/cv/content';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function FitCheckScreen() {
  const { colors } = useTheme();
  const { activeJob } = useJobs();
  const { cvs } = useCvs();
  const jobFitCvId = useCvBuilderStore((state) => state.jobFitCvId);
  const posting = activeJob?.text ?? '';
  const { profile } = useProfile();
  const { vaultFacts } = useVault();
  const t = useTranslate();

  const selectedCv = cvs.find((c) => c.id === jobFitCvId) || cvs[0];
  const filteredProfile = useMemo(
    () => applyCvContent(profile, selectedCv?.content),
    [profile, selectedCv?.content],
  );

  const hasRealDescription = Boolean(
    activeJob?.text &&
    activeJob.text.trim().length > 0 &&
    activeJob.text.trim() !== (activeJob.title || '').trim()
  );

  const { matches, score, estimateLabel, status, retry } = useJobMatch(
    hasRealDescription ? posting : '',
    filteredProfile,
    vaultFacts,
  );
  const firstGap = matches.find((match: JobFitMatch) => match.strength === 'gap');

  const hasSameContent = useMemo(() => {
    if (cvs.length <= 1) return false;
    const currentContentJson = JSON.stringify(selectedCv?.content || {});
    return cvs.every((cv) => JSON.stringify(cv.content || {}) === currentContentJson);
  }, [cvs, selectedCv]);

  if (!posting || !activeJob) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title={t('Fit check')} />
        <AppText style={[styles.bodyText, { color: colors.mutedText }]}>{t('Start with a job posting to calculate a local fit estimate.')}</AppText>
        <Button label={t('Paste a job posting')} onPress={() => router.replace('/(jobfit)/27-paste')} />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title={t('Fit check')} />
      <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
        {selectedCv ? `${t('Using CV:')} ${selectedCv.name}` : ''}
      </AppText>
      {hasSameContent ? (
        <AppText style={[styles.bodyText, { color: colors.mutedText, fontStyle: 'italic' }]}>
          {t('Your CVs have the same content. Use Choose content to make them differ.')}
        </AppText>
      ) : null}

      {!hasRealDescription ? (
        <Card>
          <AppText style={[styles.bodyText, { color: colors.mutedText }]}>{t('Add the job description to compare')}</AppText>
          <Button label={t('Edit job')} onPress={() => (router as any).dismissTo('/(jobfit)/27-paste')} />
        </Card>
      ) : (
        <>
          <View accessibilityLabel={t(`Honest fit estimate: ${score}%`)} style={[styles.scoreCircle, { borderColor: colors.primary, backgroundColor: colors.mint }]}>
            <AppText style={[styles.score, { color: colors.ink }]}>{score}%</AppText>
            <AppText style={[styles.scoreCaption, { color: colors.mutedText }]}>{t('honest estimate')} ({t(estimateLabel)})</AppText>
          </View>
          <StatusTag label={t('Estimate from local keyword matches')} status="neutral" />
          {status === 'error' ? (
            <Button label={t('Retry')} onPress={retry} variant="ghost" />
          ) : null}
          <Card>
            <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{t('Best next step')}</AppText>
            <AppText style={[styles.bodyText, { color: colors.mutedText }]} translate={false}>
              {firstGap
                ? `${t('Review the keyword')} “${firstGap.keyword}”. ${t('Add evidence only if you can verify it.')}`
                : t('Keep your supporting evidence ready to discuss in an interview.')}
            </AppText>
          </Card>
          <Card>
            <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{t('Worth applying?')}</AppText>
            <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
              {matches.some((match: JobFitMatch) => match.strength !== 'gap')
                ? t('You have evidence for some of the listed keywords. Review the gaps and decide whether the role is right for you.')
                : t('There is no matching evidence yet. Review the role requirements and decide whether to apply.')}
            </AppText>
          </Card>
        </>
      )}
      <Button label={t('Tailor my CV')} onPress={() => router.replace('/(jobfit)/30-before-and-after')} />
      <Button
        label={t('Write a cover letter')}
        onPress={() =>
          router.push({
            pathname: '/(coach)/55-cover-letter-editor',
            params: { jobId: activeJob.id, cvId: selectedCv?.id || '' },
          } as any)
        }
        variant="ghost"
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'stretch',
    gap: Spacing.sectionGap,
  },
  scoreCircle: {
    width: Spacing.extraLarge * 3,
    height: Spacing.extraLarge * 3,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: Spacing.extraSmall,
    borderRadius: Spacing.radiusPill * 2,
  },
  score: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  scoreCaption: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  sectionTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  bodyText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
