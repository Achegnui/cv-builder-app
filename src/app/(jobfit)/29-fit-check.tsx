import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, OnboardingScreen, ScreenHeader, StatusTag } from '@/components';
import { getJobFitMatches, getJobFitScore } from '@/features/jobfit/matching';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function FitCheckScreen() {
  const posting = useCvBuilderStore((state) => state.jobFitPosting);
  const profile = useCvBuilderStore((state) => state.profile);
  const vaultFacts = useCvBuilderStore((state) => state.vaultFacts);
  const matches = useMemo(
    () => getJobFitMatches(posting, profile, vaultFacts),
    [posting, profile, vaultFacts],
  );
  const score = getJobFitScore(matches);
  const firstGap = matches.find((match) => match.strength === 'gap');

  if (!posting) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title="Fit check" />
        <Text style={styles.bodyText}>Start with a job posting to calculate a local fit estimate.</Text>
        <Button label="Paste a job posting" onPress={() => router.replace('/(jobfit)/27-paste')} />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Fit check" />
      <View accessibilityLabel={`Honest fit estimate: ${score}%`} style={styles.scoreCircle}>
        <Text style={styles.score}>{score}%</Text>
        <Text style={styles.scoreCaption}>honest estimate</Text>
      </View>
      <StatusTag label="Estimate from local keyword matches" status="neutral" />
      <Card>
        <Text style={styles.sectionTitle}>Best next step</Text>
        <Text style={styles.bodyText}>
          {firstGap
            ? `Review “${firstGap.keyword}”. Add evidence only if you can verify it.`
            : 'Keep your supporting evidence ready to discuss in an interview.'}
        </Text>
      </Card>
      <Card>
        <Text style={styles.sectionTitle}>Worth applying?</Text>
        <Text style={styles.bodyText}>
          {matches.some((match) => match.strength !== 'gap')
            ? 'You have evidence for some of the listed keywords. Review the gaps and decide whether the role is right for you.'
            : 'There is no matching evidence yet. Review the role requirements and decide whether to apply.'}
        </Text>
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
    borderColor: Colors.primary,
    borderRadius: Spacing.radiusPill * 2,
    backgroundColor: Colors.mint,
  },
  score: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  scoreCaption: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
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
});
