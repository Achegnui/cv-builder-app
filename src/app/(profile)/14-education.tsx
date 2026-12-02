import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ProfileFormField, ScreenHeader } from '@/components';
import { educationSchema, type EducationForm } from '@/features/profile/schemas';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function EducationScreen() {
  const education = useCvBuilderStore((state) => state.profile.education);
  const profile = useCvBuilderStore((state) => state.profile);
  const updateProfile = useCvBuilderStore((state) => state.updateProfile);
  const { control, handleSubmit, reset } = useForm<EducationForm>({
    defaultValues: education,
    resolver: zodResolver(educationSchema),
  });

  useEffect(() => reset(education), [education, reset]);

  const save = handleSubmit((values) => {
    updateProfile({ ...profile, education: values });
    router.replace('/(profile)/09-hub');
  });

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Education" />
      <ProfileFormField control={control} label="Degree" name="degree" placeholder="B.Eng. or similar" />
      <ProfileFormField control={control} label="School" name="school" placeholder="School name" />
      <View style={styles.row}>
        <View style={styles.rowField}>
          <ProfileFormField
            control={control}
            label="Classification"
            name="classification"
            placeholder="Upper division"
          />
        </View>
        <View style={styles.rowField}>
          <ProfileFormField control={control} label="GPA" name="gpa" placeholder="3.4 / 4.0" />
        </View>
      </View>
      <Card style={styles.hint}>
        <AppText style={styles.hintText}>
          Classification and GPA are separate fields so the two are never mixed up.
        </AppText>
      </Card>
      <Button label="Save" onPress={() => void save()} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.medium,
  },
  rowField: {
    flex: 1,
  },
  hint: {
    backgroundColor: Colors.mint,
    borderColor: Colors.mint,
  },
  hintText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
