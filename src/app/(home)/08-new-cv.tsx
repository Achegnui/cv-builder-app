import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppText } from '@/components/app-text';

import { Button, Card, Chip, OnboardingScreen, TextField, useTranslate } from '@/components';
import { useCvs } from '@/data/hooks';
import type { CvFormat } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const formatNotes: Record<CvFormat, string> = {
  US: 'No photo or birth date; Letter page.',
  UK: 'Keep it concise; include a photo only if asked.',
  German: 'Include a photo and personal details if relevant.',
  Europass: 'Use a standard structure with clear sections.',
  Academic: 'Lead with education, research, and publications.',
  Technical: 'Highlight tools, projects, and measurable impact.',
};

const formats: CvFormat[] = ['US', 'UK', 'German', 'Europass', 'Academic', 'Technical'];

const cvNameSchema = z.object({
  name: z.string().trim().min(1, 'Enter a CV name.').max(60, 'CV name must be 60 characters or fewer.'),
});
type CvNameForm = z.infer<typeof cvNameSchema>;

export default function NewCvScreen() {
  const [selectedFormat, setSelectedFormat] = useState<CvFormat>('US');
  const [createdCvId, setCreatedCvId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createCv, updateCv } = useCvs();
  const t = useTranslate();

  const { control, handleSubmit, formState } = useForm<CvNameForm>({
    resolver: zodResolver(cvNameSchema),
    defaultValues: { name: '' },
    mode: 'onChange',
  });

  const onSubmit = handleSubmit(async (values) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (createdCvId) {
        await updateCv(createdCvId, { regionId: selectedFormat, name: values.name });
      } else {
        const newCv = await createCv({ format: selectedFormat, name: values.name });
        setCreatedCvId(newCv.id);
      }
      router.navigate('/(profile)/09-hub');
    } finally {
      setIsSubmitting(false);
    }
  });

  const isContinueDisabled = !formState.isValid || !selectedFormat || isSubmitting;

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <View style={styles.heading}>
        <AppText style={styles.title}>New CV</AppText>
        <AppText style={styles.description}>
          Give your CV a name and pick a format.
        </AppText>
      </View>

      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <View style={styles.fieldContainer}>
            <TextField
              label="CV name"
              placeholder="e.g. Remote developer, Masters application"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
            {fieldState.error ? (
              <AppText accessibilityRole="alert" style={styles.errorText}>
                {t(fieldState.error.message ?? '')}
              </AppText>
            ) : null}
          </View>
        )}
      />

      <View style={styles.heading}>
        <AppText style={styles.sectionTitle}>Pick a format</AppText>
        <AppText style={styles.description}>
          Your profile adapts to each one. Conventions vary by employer.
        </AppText>
      </View>

      <View style={styles.formatGrid}>
        {formats.map((format) => (
          <View key={format} style={styles.formatOption}>
            <Chip
              label={format}
              selected={selectedFormat === format}
              onPress={() => setSelectedFormat(format)}
            />
          </View>
        ))}
      </View>

      <Card style={styles.noteCard}>
        <AppText style={styles.noteTitle}>{selectedFormat} format</AppText>
        <AppText numberOfLines={1} style={styles.noteText}>
          {formatNotes[selectedFormat]}
        </AppText>
      </Card>

      <View style={styles.continueButton}>
        <Button disabled={isContinueDisabled} label={isSubmitting ? t('Saving…') : t('Continue')} onPress={() => void onSubmit()} />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  heading: {
    gap: Spacing.small,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  sectionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  fieldContainer: {
    gap: Spacing.extraSmall,
  },
  errorText: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  formatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.medium,
  },
  formatOption: {
    width: '48%',
    alignItems: 'center',
  },
  noteCard: {
    backgroundColor: Colors.mint,
    borderColor: Colors.mint,
  },
  noteTitle: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  noteText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  continueButton: {
    marginTop: 'auto',
    paddingBottom: Spacing.large,
  },
});
