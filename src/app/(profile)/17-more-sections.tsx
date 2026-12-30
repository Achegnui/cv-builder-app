import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, OnboardingScreen, ProfileFormField, ScreenHeader } from '@/components';
import {
  moreSectionsSchema,
  type MoreSectionsForm,
} from '@/features/profile/schemas';
import { useProfile } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

const sectionFields: { key: keyof MoreSectionsForm; label: string; placeholder: string }[] = [
  { key: 'certifications', label: 'Certifications', placeholder: 'One item per line' },
  { key: 'awards', label: 'Awards', placeholder: 'One item per line' },
  { key: 'languages', label: 'Languages', placeholder: 'English, French' },
  { key: 'publications', label: 'Publications', placeholder: 'One item per line' },
  { key: 'grants', label: 'Grants', placeholder: 'One item per line' },
];

export default function MoreSectionsScreen() {
  const { colors } = useTheme();
  const { profile, updateProfile } = useProfile();
  const more = profile.more;
  const { control, handleSubmit, reset } = useForm<MoreSectionsForm>({
    defaultValues: {
      certifications: more.certifications.join('\n'),
      awards: more.awards.join('\n'),
      languages: more.languages.join('\n'),
      publications: more.publications.join('\n'),
      grants: more.grants.join('\n'),
    },
    resolver: zodResolver(moreSectionsSchema),
  });

  useEffect(
    () =>
      reset({
        certifications: more.certifications.join('\n'),
        awards: more.awards.join('\n'),
        languages: more.languages.join('\n'),
        publications: more.publications.join('\n'),
        grants: more.grants.join('\n'),
      }),
    [more, reset],
  );

  const save = handleSubmit((values) => {
    updateProfile({
      ...profile,
      more: {
        certifications: parseItems(values.certifications),
        awards: parseItems(values.awards),
        languages: parseItems(values.languages),
        publications: parseItems(values.publications),
        grants: parseItems(values.grants),
      },
    });
    router.replace('/(profile)/09-hub');
  });

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="More sections" />
      <AppText style={[styles.description, { color: colors.mutedText }]}>Add only what helps this CV. Separate items with a comma or a new line.</AppText>
      {sectionFields.map((field) => (
        <ProfileFormField
          control={control}
          key={field.key}
          label={field.label}
          multiline
          name={field.key}
          placeholder={field.placeholder}
        />
      ))}
      <Button label="Save" onPress={() => void save()} />
    </OnboardingScreen>
  );
}

function parseItems(value: string) {
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
