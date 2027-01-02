import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, LimitNotice, OnboardingScreen, ScreenHeader, TextField } from '@/components';
import { getInitialCvText } from '@/features/jobfit/matching';
import { useJobs, useProfile } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function PasteScreen() {
  const { colors } = useTheme();
  const { activeJob, saveJob, startJobFit } = useJobs();
  const { profile } = useProfile();
  const savedPosting = activeJob?.text ?? '';
  const [postingDraft, setPostingDraft] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [limitReached, setLimitReached] = useState(false);
  const posting = postingDraft ?? savedPosting;

  const analyze = async () => {
    if (!posting.trim()) {
      setError('Paste a job description before analyzing the match.');
      return;
    }

    setLimitReached(false);
    try {
      await saveJob(posting.trim());
      await startJobFit(posting.trim(), getInitialCvText(profile));
      router.push('/(jobfit)/28-gap-report');
    } catch (err) {
      if (err instanceof Error && err.message === 'job_limit') {
        setLimitReached(true);
      } else {
        setError(err instanceof Error ? err.message : 'Could not save the job. Please try again.');
      }
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Paste a job posting" />
      <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
        We compare it with your profile and verified vault facts. Nothing is sent anywhere.
      </AppText>
      <TextField
        label="Job description"
        multiline
        onChangeText={(value) => {
          setPostingDraft(value);
          setError('');
        }}
        placeholder="Paste the full posting here"
        style={styles.postingInput}
        textAlignVertical="top"
        value={posting}
      />
      {error ? (
        <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
          {error}
        </AppText>
      ) : null}
      {limitReached ? (
        <LimitNotice message="You have reached the Free plan limit for saved jobs. Upgrade to save more jobs." />
      ) : null}
      <Button label="Analyze match" onPress={analyze} />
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
  postingInput: {
    minHeight: Spacing.inputHeight * 5,
    paddingTop: Spacing.medium,
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
