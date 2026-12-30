import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader, StatusTag, useTranslate } from '@/components';
import { getJobFitMatches, getJobFitScore } from '@/features/jobfit/matching';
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

  const matches = useMemo(
    () => getJobFitMatches(posting, filteredProfile, vaultFacts),
    [posting, filteredProfile, vaultFacts],
  );
  const score = getJobFitScore(matches);
  const firstGap = matches.find((match) => match.strength === 'gap');

  if (!posting) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title="Fit check" />
        <AppText style={[styles.bodyText, { color: colors.mutedText }]}>Start with a job posting to calculate a local fit estimate.</AppText>
        <Button label="Paste a job posting" onPress={() => router.replace('/(jobfit)/27-paste')} />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Fit check" />
      <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
        {selectedCv ? `${t('Using CV:')} ${selectedCv.name}` : ''}
      </AppText>
      <View accessibilityLabel={t(`Honest fit estimate: ${score}%`)} style={[styles.scoreCircle, { borderColor: colors.primary, backgroundColor: colors.mint }]}>
        <AppText style={[styles.score, { color: colors.ink }]}>{score}%</AppText>
        <AppText style={[styles.scoreCaption, { color: colors.mutedText }]}>honest estimate</AppText>
      </View>
      <StatusTag label="Estimate from local keyword matches" status="neutral" />
      <Card>
        <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Best next step</AppText>
        <AppText style={[styles.bodyText, { color: colors.mutedText }]} translate={false}>
          {firstGap
            ? `${t('Review the keyword')} “${firstGap.keyword}”. ${t('Add evidence only if you can verify it.')}`
            : t('Keep your supporting evidence ready to discuss in an interview.')}
        </AppText>
      </Card>
      <Card>
        <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Worth applying?</AppText>
        <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
          {matches.some((match) => match.strength !== 'gap')
            ? 'You have evidence for some of the listed keywords. Review the gaps and decide whether the role is right for you.'
            : 'There is no matching evidence yet. Review the role requirements and decide whether to apply.'}
        </AppText>
      </Card>
      <Button label="Tailor my CV" onPress={() => router.push('/(jobfit)/30-before-and-after')} />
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
