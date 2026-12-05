import { router } from 'expo-router';
import { ArrowDown, ArrowUp, Pencil } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, EmptyState, Icon, OnboardingScreen, ScreenHeader, useTranslate } from '@/components';
import type { ExperienceRole } from '@/features/profile/types';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function ExperienceScreen() {
  const profile = useCvBuilderStore((state) => state.profile);
  const updateProfile = useCvBuilderStore((state) => state.updateProfile);

  const openRole = (roleId?: string) => {
    router.navigate({
      pathname: '/(profile)/13-edit-role',
      params: roleId ? { roleId } : {},
    });
  };

  const moveRole = (index: number, offset: number) => {
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= profile.experience.length) {
      return;
    }

    const roles = [...profile.experience];
    [roles[index], roles[targetIndex]] = [roles[targetIndex], roles[index]];
    updateProfile({ ...profile, experience: roles });
  };

  const removeRole = (roleId: string) => {
    updateProfile({
      ...profile,
      experience: profile.experience.filter((role) => role.id !== roleId),
    });
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Experience" />
      {profile.experience.length ? (
        profile.experience.map((role, index) => (
          <ExperienceCard
            index={index}
            key={role.id}
            onEdit={() => openRole(role.id)}
            onMoveDown={() => moveRole(index, 1)}
            onMoveUp={() => moveRole(index, -1)}
            onRemove={() => removeRole(role.id)}
            role={role}
            total={profile.experience.length}
          />
        ))
      ) : (
        <EmptyState
          action={<Button label="Add role" onPress={() => openRole()} />}
          description="Add one to show your experience."
          title="No roles yet"
        />
      )}
      <AppText style={styles.description}>Use the arrows to reorder roles. Newest first works well.</AppText>
      <Button label="Add role" onPress={() => openRole()} />
    </OnboardingScreen>
  );
}

type ExperienceCardProps = {
  role: ExperienceRole;
  index: number;
  total: number;
  onEdit: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
};

function ExperienceCard({
  role,
  index,
  total,
  onEdit,
  onMoveUp,
  onMoveDown,
  onRemove,
}: ExperienceCardProps) {
  const t = useTranslate();

  return (
    <Card>
      <View style={styles.roleHeading}>
        <View style={styles.roleCopy}>
          <AppText style={styles.roleTitle} translate={false}>{role.title}</AppText>
          <AppText style={styles.description} translate={false}>
            {role.company}
            {role.start ? `, ${role.start}` : ''}
            {role.end ? ` to ${role.end}` : ''}
          </AppText>
        </View>
        <Pressable
          accessibilityLabel={t(`Edit ${role.title}`)}
          accessibilityRole="button"
          onPress={onEdit}
          style={styles.iconButton}>
          <Icon color={Colors.primary} icon={Pencil} />
        </Pressable>
      </View>
      <AppText style={styles.result} translate={false}>{role.result}</AppText>
      <View style={styles.actions}>
        <Pressable
          accessibilityLabel={t(`Move ${role.title} up`)}
          accessibilityRole="button"
          disabled={index === 0}
          onPress={onMoveUp}
          style={[styles.iconButton, index === 0 && styles.disabledButton]}>
          <Icon color={Colors.primary} icon={ArrowUp} />
        </Pressable>
        <Pressable
          accessibilityLabel={t(`Move ${role.title} down`)}
          accessibilityRole="button"
          disabled={index === total - 1}
          onPress={onMoveDown}
          style={[styles.iconButton, index === total - 1 && styles.disabledButton]}>
          <Icon color={Colors.primary} icon={ArrowDown} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onRemove}
          style={styles.removeButton}>
          <AppText style={styles.removeText}>Remove</AppText>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  roleHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
  roleCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  roleTitle: {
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
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
  iconButton: {
    width: Spacing.touchTarget,
    height: Spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
    backgroundColor: Colors.mint,
  },
  disabledButton: {
    opacity: 0.45,
  },
  removeButton: {
    minHeight: Spacing.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: Spacing.small,
  },
  removeText: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
});
