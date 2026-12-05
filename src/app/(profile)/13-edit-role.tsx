import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, OnboardingScreen, ProfileFormField, ScreenHeader } from '@/components';
import {
  experienceSchema,
  type ExperienceForm,
} from '@/features/profile/schemas';
import { createProfileEntryId, type ExperienceRole } from '@/features/profile/types';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const emptyRole: ExperienceForm = {
  title: '',
  company: '',
  start: '',
  end: '',
  result: '',
};

export default function EditRoleScreen() {
  const { roleId } = useLocalSearchParams<{ roleId?: string }>();
  const profile = useCvBuilderStore((state) => state.profile);
  const updateProfile = useCvBuilderStore((state) => state.updateProfile);
  const role = roleId ? profile.experience.find((item) => item.id === roleId) : undefined;
  const { control, handleSubmit, reset } = useForm<ExperienceForm>({
    defaultValues: role ? toFormValues(role) : emptyRole,
    resolver: zodResolver(experienceSchema),
  });

  useEffect(() => {
    reset(role ? toFormValues(role) : emptyRole);
  }, [reset, role]);

  if (roleId && !role) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title="Edit role" />
        <AppText style={styles.description}>This role could not be found.</AppText>
        <Button label="Back to profile" onPress={() => router.replace('/(profile)/09-hub')} />
      </OnboardingScreen>
    );
  }

  const save = handleSubmit((values) => {
    const now = new Date().toISOString();
    const updatedRole = {
      ...values,
      id: roleId ?? createProfileEntryId(),
      createdAt: role?.createdAt ?? now,
      updatedAt: now,
    };
    const experience = roleId
      ? profile.experience.map((item) => (item.id === roleId ? updatedRole : item))
      : [...profile.experience, updatedRole];

    updateProfile({ ...profile, experience });
    router.replace('/(profile)/09-hub');
  });

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title={roleId ? 'Edit role' : 'Add role'} />
      <ProfileFormField control={control} label="Job title" name="title" placeholder="Title" />
      <ProfileFormField control={control} label="Company" name="company" placeholder="Company" />
      <View style={styles.row}>
        <View style={styles.rowField}>
          <ProfileFormField
            control={control}
            label="Start"
            name="start"
            placeholder="YYYY-MM"
          />
        </View>
        <View style={styles.rowField}>
          <ProfileFormField
            control={control}
            label="End"
            name="end"
            placeholder="YYYY-MM or Present"
          />
        </View>
      </View>
      <ProfileFormField
        control={control}
        label="Result or contribution"
        multiline
        name="result"
        placeholder="What you did and the result"
      />
      <Button label="Save role" onPress={() => void save()} />
    </OnboardingScreen>
  );
}

function toFormValues(role: ExperienceRole) {
  return {
    title: role.title,
    company: role.company,
    start: role.start,
    end: role.end,
    result: role.result,
  };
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
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
