import { router } from 'expo-router';
import { ArrowDown, ArrowUp, Pencil } from 'lucide-react-native';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Button, Card, EmptyState, Icon, OnboardingScreen, ScreenHeader, useTranslate } from '@/components';
import type { EducationEntry } from '@/features/profile/types';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function EducationListScreen() {
  const profile = useCvBuilderStore((state) => state.profile);
  const updateProfile = useCvBuilderStore((state) => state.updateProfile);
  const t = useTranslate();

  const openEducation = (educationId?: string) => {
    router.navigate({
      pathname: '/(profile)/14-edit-education',
      params: educationId ? { educationId } : {},
    } as any);
  };

  const moveEducation = (index: number, offset: number) => {
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= profile.education.length) return;
    const items = [...profile.education];
    [items[index], items[targetIndex]] = [items[targetIndex], items[index]];
    updateProfile({ ...profile, education: items });
  };

  const removeEducation = (educationId: string) => {
    Alert.alert(
      t('Delete education'),
      t('Are you sure you want to remove this education entry?'),
      [
        { text: t('Cancel'), style: 'cancel' },
        {
          text: t('Delete'),
          style: 'destructive',
          onPress: () => {
            updateProfile({
              ...profile,
              education: profile.education.filter((item) => item.id !== educationId),
            });
          },
        },
      ],
    );
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Education" />
      {profile.education.length ? (
        profile.education.map((edu, index) => (
          <EducationCard
            index={index}
            key={edu.id}
            onEdit={() => openEducation(edu.id)}
            onMoveDown={() => moveEducation(index, 1)}
            onMoveUp={() => moveEducation(index, -1)}
            onRemove={() => removeEducation(edu.id)}
            education={edu}
            total={profile.education.length}
          />
        ))
      ) : (
        <EmptyState
          action={<Button label="Add education" onPress={() => openEducation()} />}
          description="Add one to show your background."
          title="No education yet"
        />
      )}
      <AppText style={styles.description}>Use arrows to reorder. Newest first works best.</AppText>
      <Button label="Add education" onPress={() => openEducation()} />
    </OnboardingScreen>
  );
}

type EducationCardProps = {
  education: EducationEntry;
  index: number;
  total: number;
  onEdit: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
};

function EducationCard({ education, index, total, onEdit, onMoveUp, onMoveDown, onRemove }: EducationCardProps) {
  const t = useTranslate();
  const dateRange = [education.startYear, education.endYear === 'Present' ? t('Present') : education.endYear]
    .filter(Boolean)
    .join(' – ');

  return (
    <Card>
      <View style={styles.cardHeading}>
        <View style={styles.cardCopy}>
          <AppText style={styles.cardTitle} translate={false}>{education.degree || t('Degree')}</AppText>
          <AppText style={styles.description} translate={false}>
            {education.school}
            {education.field ? ` · ${education.field}` : ''}
            {dateRange ? `, ${dateRange}` : ''}
          </AppText>
        </View>
        <Pressable accessibilityLabel={t(`Edit education`)} accessibilityRole="button" onPress={onEdit} style={styles.iconButton}>
          <Icon color={Colors.primary} icon={Pencil} />
        </Pressable>
      </View>
      {education.classification ? <AppText style={styles.detail} translate={false}>{education.classification}</AppText> : null}
      {education.gpa ? <AppText style={styles.detail} translate={false}>GPA: {education.gpa}</AppText> : null}
      <View style={styles.actions}>
        <Pressable accessibilityLabel={t(`Move up`)} accessibilityRole="button" disabled={index === 0} onPress={onMoveUp} style={[styles.iconButton, index === 0 && styles.disabledButton]}>
          <Icon color={Colors.primary} icon={ArrowUp} />
        </Pressable>
        <Pressable accessibilityLabel={t(`Move down`)} accessibilityRole="button" disabled={index === total - 1} onPress={onMoveDown} style={[styles.iconButton, index === total - 1 && styles.disabledButton]}>
          <Icon color={Colors.primary} icon={ArrowDown} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onRemove} style={styles.removeButton}>
          <AppText style={styles.removeText}>Remove</AppText>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.sectionGap },
  cardHeading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.small },
  cardCopy: { flex: 1, gap: Spacing.extraSmall },
  cardTitle: { color: Colors.ink, fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  description: { color: Colors.mutedText, fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  detail: { color: Colors.ink, fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.small },
  iconButton: { width: Spacing.touchTarget, height: Spacing.touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: Spacing.radiusPill, backgroundColor: Colors.mint },
  disabledButton: { opacity: 0.45 },
  removeButton: { minHeight: Spacing.touchTarget, justifyContent: 'center', paddingHorizontal: Spacing.small },
  removeText: { color: Colors.alertText, fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.bodySmall },
});
