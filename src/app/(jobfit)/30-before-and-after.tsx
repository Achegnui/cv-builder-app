import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader, StatusTag, useTranslate } from '@/components';
import { addVerifiedFactToCvText, getVerifiedSuggestions } from '@/features/jobfit/matching';
import { useCvBuilderStore } from '@/store/cv-builder';
import { useJobs, useVault } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function BeforeAndAfterScreen() {
  const { colors } = useTheme();
  const { activeJob } = useJobs();
  const posting = activeJob?.text ?? '';
  const cvText = useCvBuilderStore((state) => state.jobFitCvText);
  const { vaultFacts } = useVault();
  const decision = useCvBuilderStore((state) => state.jobFitDecision);
  const saveCvText = useCvBuilderStore((state) => state.saveJobFitCvText);
  const t = useTranslate();
  const suggestions = useMemo(
    () => getVerifiedSuggestions(posting, vaultFacts),
    [posting, vaultFacts],
  );
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const suggestion = suggestions[suggestionIndex];
  const afterText = suggestion ? addVerifiedFactToCvText(cvText, suggestion.label) : cvText;
  const currentDecision =
    suggestion && decision?.factId === suggestion.id ? decision.outcome : null;

  if (!posting) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title="Tailor my CV" />
        <AppText style={[styles.bodyText, { color: colors.mutedText }]}>Analyze a job posting before tailoring your CV.</AppText>
        <Button label="Paste a job posting" onPress={() => router.replace('/(jobfit)/27-paste')} />
      </OnboardingScreen>
    );
  }

  const recordDecision = (outcome: 'accepted' | 'rejected') => {
    if (!suggestion) {
      return;
    }
    saveCvText(outcome === 'accepted' ? afterText : cvText, {
      factId: suggestion.id,
      outcome,
    });
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Tailor my CV" />
      <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
        Any added line is copied exactly from a verified vault fact. No new claims are generated.
      </AppText>
      <Card>
        <StatusTag label="Before" status="neutral" />
        <AppText style={[styles.beforeText, { color: colors.ink }]} translate={false}>
          {cvText || t('No CV text saved yet.')}
        </AppText>
      </Card>
      <Card style={[styles.afterCard, { backgroundColor: colors.successSurface, borderColor: colors.successSurface }]}>
        <StatusTag label="After" status="success" />
        <AppText style={[styles.afterText, { color: colors.darkTealText }]} translate={false}>
          {suggestion ? afterText || suggestion.label : 'No verified vault fact matches this posting yet.'}
        </AppText>
        {suggestion ? (
          <AppText style={[styles.evidence, { color: colors.darkTealText }]} translate={false}>
            {`${t('Verified vault fact:')} ${suggestion.label}`}
          </AppText>
        ) : null}
      </Card>
      {currentDecision ? (
        <StatusTag
          label={currentDecision === 'accepted' ? 'Accepted · saved to CV text' : 'Rejected · CV text kept'}
          status={currentDecision === 'accepted' ? 'success' : 'neutral'}
        />
      ) : null}
      {suggestion ? (
        <>
          <Button label="Accept" onPress={() => recordDecision('accepted')} />
          <Button label="Reject" onPress={() => recordDecision('rejected')} variant="ghost" />
          {suggestions.length > 1 ? (
            <Button
              label="Next change"
              onPress={() => setSuggestionIndex((index) => (index + 1) % suggestions.length)}
              variant="ghost"
            />
          ) : null}
        </>
      ) : (
        <Card>
          <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
            Verify a relevant fact in your vault before adding it to this CV.
          </AppText>
          <Button label="Open Evidence Vault" onPress={() => router.push('/(tabs)/vault')} variant="ghost" />
        </Card>
      )}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  bodyText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  beforeText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  afterCard: {},
  afterText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  evidence: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
});
