import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Button, Card, OnboardingScreen, ProfileFormField, ScreenHeader } from '@/components';
import { educationSchema, type EducationForm } from '@/features/profile/schemas';
import { createProfileEntryId, type EducationEntry } from '@/features/profile/types';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const emptyEducation: EducationForm = {
  degree: '',
  school: '',
  field: '',
  classification: '',
  gpa: '',
  startYear: '',
  endYear: '',
  notes: '',
};

export default function EditEducationScreen() {
  const { educationId } = useLocalSearchParams<{ educationId?: string }>();
  const profile = useCvBuilderStore((state) => state.profile);
  const updateProfile = useCvBuilderStore((state) => state.updateProfile);
  const education = educationId ? profile.education.find((item) => item.id === educationId) : undefined;

  const { control, handleSubmit, reset } = useForm<EducationForm>({
    defaultValues: education ? toFormValues(education) : emptyEducation,
    resolver: zodResolver(educationSchema),
  });

  useEffect(() => {
    reset(education ? toFormValues(education) : emptyEducation);
  }, [reset, education]);

  if (educationId && !education) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title="Edit education" />
        <AppText style={styles.description}>This education entry could not be found.</AppText>
        <Button label="Back to education list" onPress={() => router.replace('/(profile)/14-education')} />
      </OnboardingScreen>
    );
  }

  const save = handleSubmit((values) => {
    const now = new Date().toISOString();
    const updatedEntry: EducationEntry = {
      ...values,
      id: educationId ?? createProfileEntryId(),
      createdAt: education?.createdAt ?? now,
      updatedAt: now,
    };
    const educationList = educationId
      ? profile.education.map((item) => (item.id === educationId ? updatedEntry : item))
      : [updatedEntry, ...profile.education];

    updateProfile({ ...profile, education: educationList });
    router.replace('/(profile)/14-education');
  });

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title={educationId ? 'Edit education' : 'Add education'} />
      <ProfileFormField control={control} label="Degree" name="degree" placeholder="B.Eng. or similar" />
      <ProfileFormField control={control} label="School" name="school" placeholder="School name" />
      <ProfileFormField control={control} label="Field of study (optional)" name="field" placeholder="Computer Science" />
      <View style={styles.row}>
        <View style={styles.rowField}>
          <ProfileFormField control={control} label="Start year" name="startYear" placeholder="YYYY" />
        </View>
        <View style={styles.rowField}>
          <ProfileFormField control={control} label="End year" name="endYear" placeholder="YYYY or Present" />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.rowField}>
          <ProfileFormField control={control} label="Classification" name="classification" placeholder="Upper division" />
        </View>
        <View style={styles.rowField}>
          <ProfileFormField control={control} label="GPA" name="gpa" placeholder="3.4 / 4.0" />
        </View>
      </View>
      <ProfileFormField control={control} label="Notes (optional)" multiline name="notes" placeholder="Relevant coursework, honours, etc." />
      <Card style={styles.hint}>
        <AppText style={styles.hintText}>Classification and GPA are separate fields so the two are never mixed up.</AppText>
      </Card>
      <Button label="Save education" onPress={() => void save()} />
    </OnboardingScreen>
  );
}

function toFormValues(entry: EducationEntry): EducationForm {
  return {
    degree: entry.degree,
    school: entry.school,
    field: entry.field ?? '',
    classification: entry.classification,
    gpa: entry.gpa,
    startYear: entry.startYear,
    endYear: entry.endYear,
    notes: entry.notes ?? '',
  };
}

const styles = StyleSheet.create({
  content: { gap: Spacing.sectionGap },
  row: { flexDirection: 'row', gap: Spacing.medium },
  rowField: { flex: 1 },
  hint: { backgroundColor: Colors.mint, borderColor: Colors.mint },
  hintText: { color: Colors.darkTealText, fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  description: { color: Colors.mutedText, fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
});