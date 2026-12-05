import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Pencil } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import {
  Button,
  Card,
  EmptyState,
  Icon,
  OnboardingScreen,
  ProfileFormField,
  ScreenHeader,
  useTranslate,
} from '@/components';
import { projectSchema, type ProjectForm } from '@/features/profile/schemas';
import { createProfileEntryId, type Project } from '@/features/profile/types';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const emptyProject: ProjectForm = {
  title: '',
  stack: '',
  link: '',
  result: '',
};

export default function ProjectsScreen() {
  const profile = useCvBuilderStore((state) => state.profile);
  const updateProfile = useCvBuilderStore((state) => state.updateProfile);
  const t = useTranslate();
  const [showForm, setShowForm] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const editingProject = editingProjectId
    ? profile.projects.find((project) => project.id === editingProjectId)
    : undefined;
  const { control, handleSubmit, reset } = useForm<ProjectForm>({
    defaultValues: emptyProject,
    resolver: zodResolver(projectSchema),
  });

  useEffect(() => {
    reset(editingProject ? toFormValues(editingProject) : emptyProject);
  }, [editingProject, reset]);

  const openNewProject = () => {
    setEditingProjectId(null);
    setShowForm(true);
    reset(emptyProject);
  };

  const saveProject = handleSubmit((values) => {
    const now = new Date().toISOString();
    const updatedProject: Project = {
      ...values,
      id: editingProjectId ?? createProfileEntryId(),
      createdAt: editingProject?.createdAt ?? now,
      updatedAt: now,
    };
    const projects = editingProjectId
      ? profile.projects.map((project) =>
          project.id === editingProjectId ? updatedProject : project,
        )
      : [...profile.projects, updatedProject];

    updateProfile({ ...profile, projects });
    router.replace('/(profile)/09-hub');
  });

  const removeProject = (projectId: string) => {
    updateProfile({
      ...profile,
      projects: profile.projects.filter((project) => project.id !== projectId),
    });
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Projects" />
      {profile.projects.map((project) => (
        <Card key={project.id}>
          <View style={styles.projectHeading}>
            <AppText style={styles.projectTitle} translate={false}>{project.title}</AppText>
            <Pressable
              accessibilityLabel={t(`Edit ${project.title}`)}
              accessibilityRole="button"
              onPress={() => {
                setEditingProjectId(project.id);
                setShowForm(true);
              }}
              style={styles.iconButton}>
              <Icon color={Colors.primary} icon={Pencil} />
            </Pressable>
          </View>
          <AppText style={styles.description} translate={false}>{project.stack}</AppText>
          <AppText style={styles.description} translate={false}>{project.link}</AppText>
          <AppText style={styles.result} translate={false}>{project.result}</AppText>
          <Pressable
            accessibilityRole="button"
            onPress={() => removeProject(project.id)}
            style={styles.removeButton}>
            <AppText style={styles.removeText}>Remove</AppText>
          </Pressable>
        </Card>
      ))}

      {showForm ? (
        <>
          <AppText style={styles.formTitle}>{editingProjectId ? 'Edit project' : 'Add project'}</AppText>
          <ProfileFormField
            control={control}
            label="Project name"
            name="title"
            placeholder="Project name"
          />
          <ProfileFormField
            control={control}
            label="Stack"
            name="stack"
            placeholder="Next.js, Supabase"
          />
          <ProfileFormField
            autoCapitalize="none"
            control={control}
            keyboardType="url"
            label="Project link"
            name="link"
            placeholder="https://..."
          />
          <ProfileFormField
            control={control}
            label="One result"
            multiline
            name="result"
            placeholder="What changed because of this project?"
          />
          <AppText style={styles.description}>Each project needs a stack, a link and one result.</AppText>
          <Button label="Save" onPress={() => void saveProject()} />
          <Button
            label="Cancel"
            onPress={() => {
              setShowForm(false);
              setEditingProjectId(null);
            }}
            variant="ghost"
          />
        </>
      ) : (
        <>
          {!profile.projects.length ? (
            <EmptyState
              action={<Button label="Add project" onPress={openNewProject} variant="ghost" />}
              description="Add a project with a clear result."
              title="No projects yet"
            />
          ) : null}
          <Button label="Add project" onPress={openNewProject} variant="ghost" />
          <Button label="Save" onPress={() => router.replace('/(profile)/09-hub')} />
        </>
      )}
    </OnboardingScreen>
  );
}

function toFormValues(project: Project): ProjectForm {
  return {
    title: project.title,
    stack: project.stack,
    link: project.link,
    result: project.result,
  };
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  projectHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.small,
  },
  projectTitle: {
    flex: 1,
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  result: {
    color: Colors.ink,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  formTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  iconButton: {
    width: Spacing.touchTarget,
    height: Spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
    backgroundColor: Colors.mint,
  },
  removeButton: {
    minHeight: Spacing.touchTarget,
    justifyContent: 'center',
  },
  removeText: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
});
