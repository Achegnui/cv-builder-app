import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, OnboardingScreen, ScreenHeader, TextField } from '@/components';
import { getInitialCvText } from '@/features/jobfit/matching';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function PasteScreen() {
  const savedPosting = useCvBuilderStore((state) => state.jobFitPosting);
  const profile = useCvBuilderStore((state) => state.profile);
  const startJobFit = useCvBuilderStore((state) => state.startJobFit);
  const saveSavedJob = useCvBuilderStore((state) => state.saveSavedJob);
  const [postingDraft, setPostingDraft] = useState<string | null>(null);
  const [error, setError] = useState('');
  const posting = postingDraft ?? savedPosting;

  const analyze = () => {
    if (!posting.trim()) {
      setError('Paste a job description before analyzing the match.');
      return;
    }

    saveSavedJob(posting.trim());
    startJobFit(posting.trim(), getInitialCvText(profile));
    router.push('/(jobfit)/28-gap-report');
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Paste a job posting" />
      <AppText style={styles.bodyText}>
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
        <AppText accessibilityRole="alert" style={styles.error}>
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
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  postingInput: {
    minHeight: Spacing.inputHeight * 5,
    paddingTop: Spacing.medium,
  },
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
