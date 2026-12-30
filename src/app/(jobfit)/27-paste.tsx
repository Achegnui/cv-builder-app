import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, OnboardingScreen, ScreenHeader, TextField } from '@/components';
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
  const posting = postingDraft ?? savedPosting;

  const analyze = async () => {
    if (!posting.trim()) {
      setError('Paste a job description before analyzing the match.');
      return;
    }

    await saveJob(posting.trim());
    await startJobFit(posting.trim(), getInitialCvText(profile));
    router.push('/(jobfit)/28-gap-report');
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
