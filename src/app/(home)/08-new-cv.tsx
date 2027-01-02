import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppText } from '@/components/app-text';

import { Button, Card, Chip, LimitNotice, OnboardingScreen, TextField, useTranslate } from '@/components';
import { useCvs } from '@/data/hooks';
import type { CvFormat } from '@/store/cv-builder';
import { Fonts, Spacing, useTheme } from '@/theme';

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
  const { colors } = useTheme();
  const [selectedFormat, setSelectedFormat] = useState<CvFormat>('US');
  const [createdCvId, setCreatedCvId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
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
    setLimitReached(false);
    try {
      if (createdCvId) {
        await updateCv(createdCvId, { regionId: selectedFormat, name: values.name });
        router.replace({ pathname: '/cv/[id]', params: { id: createdCvId } });
      } else {
        const newCv = await createCv({ format: selectedFormat, name: values.name });
        setCreatedCvId(newCv.id);
        router.replace({ pathname: '/cv/[id]', params: { id: newCv.id } });
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'cv_limit') {
        setLimitReached(true);
      } else {
        throw err;
      }
    } finally {
      setIsSubmitting(false);
    }
  });

  const isContinueDisabled = !formState.isValid || !selectedFormat || isSubmitting;

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <View style={styles.heading}>
        <AppText style={[styles.title, { color: colors.ink }]}>New CV</AppText>
        <AppText style={[styles.description, { color: colors.mutedText }]}>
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
              <AppText accessibilityRole="alert" style={[styles.errorText, { color: colors.alertText }]}>
                {t(fieldState.error.message ?? '')}
              </AppText>
            ) : null}
          </View>
        )}
      />

      <View style={styles.heading}>
        <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Pick a format</AppText>
        <AppText style={[styles.description, { color: colors.mutedText }]}>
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

      <Card style={[styles.noteCard, { backgroundColor: colors.mint, borderColor: colors.mint }]}>
        <AppText style={[styles.noteTitle, { color: colors.darkTealText }]}>{selectedFormat} format</AppText>
        <AppText numberOfLines={1} style={[styles.noteText, { color: colors.darkTealText }]}>
          {formatNotes[selectedFormat]}
        </AppText>
      </Card>
      {limitReached ? (
        <LimitNotice message="You have reached the Free plan limit for CVs. Upgrade to create more CVs." />
      ) : null}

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
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  sectionTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  fieldContainer: {
    gap: Spacing.extraSmall,
  },
  errorText: {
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
  noteCard: {},
  noteTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  noteText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  continueButton: {
    marginTop: 'auto',
    paddingBottom: Spacing.large,
  },
});
