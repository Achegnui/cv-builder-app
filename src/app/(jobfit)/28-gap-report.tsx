import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, OnboardingScreen, ScreenHeader, StatusTag } from '@/components';
import { getJobFitMatches, type JobFitMatch } from '@/features/jobfit/matching';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const matchGroups: {
  title: string;
  strength: JobFitMatch['strength'];
  status: 'success' | 'warning' | 'error';
}[] = [
  { title: 'Strong match', strength: 'strong', status: 'success' },
  { title: 'Partial match', strength: 'partial', status: 'warning' },
  { title: 'Gap', strength: 'gap', status: 'error' },
];

export default function GapReportScreen() {
  const posting = useCvBuilderStore((state) => state.jobFitPosting);
  const profile = useCvBuilderStore((state) => state.profile);
  const vaultFacts = useCvBuilderStore((state) => state.vaultFacts);
  const matches = useMemo(
    () => getJobFitMatches(posting, profile, vaultFacts),
    [posting, profile, vaultFacts],
  );

  if (!posting) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title="Match report" />
        <Text style={styles.bodyText}>Paste a job posting to see its evidence-backed match report.</Text>
        <Button label="Paste a job posting" onPress={() => router.replace('/(jobfit)/27-paste')} />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Match report" />
      <Text style={styles.bodyText}>Local keyword comparison · evidence shown for each word</Text>
      {matchGroups.map((group) => {
        const groupMatches = matches.filter((match) => match.strength === group.strength);

        return (
          <Card key={group.strength}>
            <View style={styles.groupHeader}>
              <Text style={styles.sectionTitle}>{group.title}</Text>
              <StatusTag label={`${groupMatches.length}`} status={group.status} />
            </View>
            {groupMatches.length ? (
              groupMatches.map((match) => (
                <View key={match.keyword} style={styles.match}>
                  <Text style={styles.keyword}>{match.keyword}</Text>
                  {match.evidence.length ? (
                    match.evidence.map((evidence) => (
                      <Text key={evidence} style={styles.evidence}>
                        {evidence}
                      </Text>
                    ))
                  ) : (
                    <Text style={styles.evidence}>No matching evidence in your profile or verified vault.</Text>
                  )}
                </View>
              ))
            ) : (
              <Text style={styles.evidence}>No keywords in this group.</Text>
            )}
          </Card>
        );
      })}
      {!matches.length ? (
        <Card>
          <Text style={styles.evidence}>No keywords were found in this posting to compare.</Text>
        </Card>
      ) : null}
      <Button label="See fit check" onPress={() => router.push('/(jobfit)/29-fit-check')} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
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
  match: {
    gap: Spacing.extraSmall,
  },
  keyword: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  evidence: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
