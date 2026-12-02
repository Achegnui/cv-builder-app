import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ProfileFormField, ScreenHeader } from '@/components';
import { summarySchema, type SummaryForm } from '@/features/profile/schemas';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function SummaryScreen() {
  const summary = useCvBuilderStore((state) => state.profile.summary);
  const profile = useCvBuilderStore((state) => state.profile);
  const updateProfile = useCvBuilderStore((state) => state.updateProfile);
  const vaultFacts = useCvBuilderStore((state) => state.vaultFacts);
  const { control, handleSubmit, reset, setValue } = useForm<SummaryForm>({
    defaultValues: { summary },
    resolver: zodResolver(summarySchema),
  });

  useEffect(() => reset({ summary }), [reset, summary]);

  const save = handleSubmit((values) => {
    updateProfile({ ...profile, summary: values.summary });
    router.replace('/(profile)/09-hub');
  });

  const useVaultFacts = () => {
    const skillFacts = vaultFacts
      .filter((fact) => fact.category === 'Skills')
      .slice(0, 3)
      .map((fact) => fact.label);
    const educationFact = vaultFacts.find((fact) => fact.category === 'Education');
    const draft = [
      skillFacts.length ? `Skills include ${skillFacts.join(', ')}` : '',
      educationFact ? `Education includes ${educationFact.label}` : '',
    ]
      .filter(Boolean)
      .join('. ');

    if (draft) {
      setValue('summary', `${draft}.`, { shouldDirty: true, shouldValidate: true });
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Summary" />
      <AppText style={styles.description}>Two to three lines that say who you are and what you offer.</AppText>
      <ProfileFormField
        control={control}
        label="Your summary"
        multiline
        name="summary"
        placeholder="Write in your own words"
      />
      <Card style={styles.hint}>
        <AppText style={styles.hintTitle}>Need a starting point?</AppText>
        <AppText style={styles.hintText}>Use facts already in your vault. Review the draft before saving.</AppText>
      </Card>
      <Button label="Use my facts" onPress={useVaultFacts} variant="ghost" />
      <Button label="Save" onPress={() => void save()} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  hint: {
    backgroundColor: Colors.mint,
    borderColor: Colors.mint,
  },
  hintTitle: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  hintText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
