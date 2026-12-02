import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Chip, OnboardingScreen, ProfileFormField, ScreenHeader } from '@/components';
import { skillSchema, type SkillForm } from '@/features/profile/schemas';
import { skillGroups, type SkillGroup } from '@/features/profile/types';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function SkillsScreen() {
  const profile = useCvBuilderStore((state) => state.profile);
  const updateProfile = useCvBuilderStore((state) => state.updateProfile);
  const [selectedGroup, setSelectedGroup] = useState<SkillGroup>('frontend');
  const { control, handleSubmit, reset, resetField } = useForm<SkillForm>({
    defaultValues: { skill: '' },
    resolver: zodResolver(skillSchema),
  });

  useEffect(() => reset({ skill: '' }), [reset]);

  const addSkill = handleSubmit(({ skill }) => {
    const isDuplicate = Object.values(profile.skills).some((group) =>
      group.some((item) => item.toLocaleLowerCase() === skill.toLocaleLowerCase()),
    );
    if (!isDuplicate) {
      updateProfile({
        ...profile,
        skills: {
          ...profile.skills,
          [selectedGroup]: [...profile.skills[selectedGroup], skill],
        },
      });
    }
    resetField('skill');
  });

  const removeSkill = (group: SkillGroup, skill: string) => {
    updateProfile({
      ...profile,
      skills: {
        ...profile.skills,
        [group]: profile.skills[group].filter((item) => item !== skill),
      },
    });
  };

  const save = () => {
    router.replace('/(profile)/09-hub');
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Skills" />
      {skillGroups.map((group) => (
        <View key={group.key} style={styles.group}>
          <AppText style={styles.groupTitle}>{group.label}</AppText>
          <View style={styles.chipRow}>
            {profile.skills[group.key].length ? (
              profile.skills[group.key].map((skill) => (
                <Chip
                  key={skill}
                  label={`${skill}  ×`}
                  onPress={() => removeSkill(group.key, skill)}
                  selected
                  translate={false}
                />
              ))
            ) : (
              <AppText style={styles.emptyText}>No skills added</AppText>
            )}
          </View>
        </View>
      ))}
      <View style={styles.groupPicker}>
        <AppText style={styles.label}>Add to group</AppText>
        <View style={styles.chipRow}>
          {skillGroups.map((group) => (
            <Chip
              key={group.key}
              label={group.label}
              onPress={() => setSelectedGroup(group.key)}
              selected={selectedGroup === group.key}
            />
          ))}
        </View>
      </View>
      <ProfileFormField
        autoCapitalize="words"
        control={control}
        label="Add a skill"
        name="skill"
        placeholder="Type a skill"
      />
      <Button label="Add skill" onPress={() => void addSkill()} variant="ghost" />
      <Button label="Save" onPress={save} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  group: {
    gap: Spacing.small,
  },
  groupTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.small,
  },
  emptyText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  groupPicker: {
    gap: Spacing.small,
  },
  label: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
  },
});
