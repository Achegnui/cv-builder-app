import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader, StatusTag, useTranslate } from '@/components';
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
  const t = useTranslate();
  const matches = useMemo(
    () => getJobFitMatches(posting, profile, vaultFacts),
    [posting, profile, vaultFacts],
  );

  if (!posting) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title="Match report" />
        <AppText style={styles.bodyText}>Paste a job posting to see its evidence-backed match report.</AppText>
        <Button label="Paste a job posting" onPress={() => router.replace('/(jobfit)/27-paste')} />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Match report" />
      <AppText style={styles.bodyText}>Local keyword comparison · evidence shown for each word</AppText>
      {matchGroups.map((group) => {
        const groupMatches = matches.filter((match) => match.strength === group.strength);

        return (
          <Card key={group.strength}>
            <View style={styles.groupHeader}>
              <AppText style={styles.sectionTitle}>{group.title}</AppText>
              <StatusTag label={`${groupMatches.length}`} status={group.status} />
            </View>
            {groupMatches.length ? (
              groupMatches.map((match) => (
                <View key={match.keyword} style={styles.match}>
                  <AppText style={styles.keyword} translate={false}>{match.keyword}</AppText>
                  {match.evidence.length ? (
                    match.evidence.map((evidence) => (
                      <AppText key={evidence} style={styles.evidence} translate={false}>
                        {formatEvidence(evidence, t)}
                      </AppText>
                    ))
                  ) : (
                    <AppText style={styles.evidence}>No matching evidence in your profile or verified vault.</AppText>
                  )}
                </View>
              ))
            ) : (
              <AppText style={styles.evidence}>No keywords in this group.</AppText>
            )}
          </Card>
        );
      })}
      {!matches.length ? (
        <Card>
          <AppText style={styles.evidence}>No keywords were found in this posting to compare.</AppText>
        </Card>
      ) : null}
      <Button label="See fit check" onPress={() => router.push('/(jobfit)/29-fit-check')} />
    </OnboardingScreen>
  );
}

function formatEvidence(evidence: string, t: (text: string) => string) {
  const separator = evidence.indexOf(': ');
  if (separator < 0) {
    return evidence;
  }
  const source = evidence.slice(0, separator);
  return `${t(`${source}:`)} ${evidence.slice(separator + 2)}`;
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
