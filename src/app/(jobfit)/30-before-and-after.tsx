import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader, StatusTag, useTranslate } from '@/components';
import { addVerifiedFactToCvText, getVerifiedSuggestions } from '@/features/jobfit/matching';
import { useCvBuilderStore } from '@/store/cv-builder';
import { useJobs, useVault } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';

export default function BeforeAndAfterScreen() {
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
        <AppText style={styles.bodyText}>Analyze a job posting before tailoring your CV.</AppText>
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
      <AppText style={styles.bodyText}>
        Any added line is copied exactly from a verified vault fact. No new claims are generated.
      </AppText>
      <Card>
        <StatusTag label="Before" status="neutral" />
        <AppText style={styles.beforeText} translate={false}>
          {cvText || t('No CV text saved yet.')}
        </AppText>
      </Card>
      <Card style={styles.afterCard}>
        <StatusTag label="After" status="success" />
        <AppText style={styles.afterText} translate={false}>
          {suggestion ? afterText || suggestion.label : 'No verified vault fact matches this posting yet.'}
        </AppText>
        {suggestion ? (
          <AppText style={styles.evidence} translate={false}>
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
          <AppText style={styles.bodyText}>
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
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  beforeText: {
    color: Colors.ink,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  afterCard: {
    backgroundColor: Colors.successSurface,
    borderColor: Colors.successSurface,
  },
  afterText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  evidence: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
});
