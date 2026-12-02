import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button, Card, OnboardingScreen, ScreenHeader, StatusTag } from '@/components';
import { addVerifiedFactToCvText, getVerifiedSuggestions } from '@/features/jobfit/matching';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function BeforeAndAfterScreen() {
  const posting = useCvBuilderStore((state) => state.jobFitPosting);
  const cvText = useCvBuilderStore((state) => state.jobFitCvText);
  const vaultFacts = useCvBuilderStore((state) => state.vaultFacts);
  const decision = useCvBuilderStore((state) => state.jobFitDecision);
  const saveCvText = useCvBuilderStore((state) => state.saveJobFitCvText);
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
        <Text style={styles.bodyText}>Analyze a job posting before tailoring your CV.</Text>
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
      <Text style={styles.bodyText}>
        Any added line is copied exactly from a verified vault fact. No new claims are generated.
      </Text>
      <Card>
        <StatusTag label="Before" status="neutral" />
        <Text style={styles.beforeText}>{cvText || 'No CV text saved yet.'}</Text>
      </Card>
      <Card style={styles.afterCard}>
        <StatusTag label="After" status="success" />
        <Text style={styles.afterText}>
          {suggestion ? afterText || suggestion.label : 'No verified vault fact matches this posting yet.'}
        </Text>
        {suggestion ? (
          <Text style={styles.evidence}>Verified vault fact: {suggestion.label}</Text>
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
          <Text style={styles.bodyText}>
            Verify a relevant fact in your vault before adding it to this CV.
          </Text>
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
