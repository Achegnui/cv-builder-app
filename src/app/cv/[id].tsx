import { router, useLocalSearchParams } from 'expo-router';
import { ChevronRight, FileText } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppText } from '@/components/app-text';

import { Button, Card, Chip, DataState, Icon, OnboardingScreen, ScreenHeader, TextField, useTranslate } from '@/components';
import { getCvEditedLabel } from '@/lib/cv-date';
import { getDoctorFindings } from '@/features/profile/doctor';
import { useCv, useProfile } from '@/data/hooks';
import type { CvFormat } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const formats: CvFormat[] = ['US', 'UK', 'German', 'Europass', 'Academic', 'Technical'];

const cvNameSchema = z.object({
  name: z.string().trim().min(1, 'Enter a CV name.').max(60, 'CV name must be 60 characters or fewer.'),
});
type CvNameForm = z.infer<typeof cvNameSchema>;

export default function CvDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [showFormats, setShowFormats] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const { cv, loading, error, refetch, updateCv, duplicateCv, deleteCv } = useCv(id);
  const { profile, loading: profileLoading, error: profileError, refetch: profileRefetch } = useProfile();
  const t = useTranslate();

  const { control, handleSubmit, reset, formState } = useForm<CvNameForm>({
    resolver: zodResolver(cvNameSchema),
    defaultValues: { name: cv?.name || '' },
    mode: 'onChange',
  });

  const issueCount = getDoctorFindings(profile).length;
  const styleSummary = cv ? `${cv.templateId}, ${cv.style.accentColor}` : '';

  const duplicate = async () => {
    if (!cv) return;
    const duplicateId = await duplicateCv(cv.id);
    if (duplicateId) {
      router.replace({ pathname: '/cv/[id]', params: { id: duplicateId } });
    }
  };

  const deleteSelectedCv = async () => {
    if (!cv) return;
    await deleteCv(cv.id);
    setDeleteOpen(false);
    router.replace('/(tabs)/cvs');
  };

  const onSaveRename = handleSubmit(async (values) => {
    if (!cv) return;
    await updateCv(cv.id, { name: values.name });
    setRenameOpen(false);
  });

  return (
    <DataState loading={loading || profileLoading} error={error || profileError} onRetry={() => { void refetch(); void profileRefetch(); }}>
      <OnboardingScreen contentStyle={styles.content}>
      {!cv ? (
        <>
          <ScreenHeader onBack={() => router.replace('/(tabs)/cvs')} title="CV not found" />
          <AppText style={styles.description}>This CV may have been deleted.</AppText>
          <Button label="Back to My CVs" onPress={() => router.replace('/(tabs)/cvs')} />
        </>
      ) : (
        <>
          <ScreenHeader
            onBack={() => router.back()}
            onPressTitle={() => {
              reset({ name: cv.name });
              setRenameOpen(true);
            }}
            subtitle={`${cv.regionId} format · ${getCvEditedLabel(cv.updatedAt)}`}
            title={cv.name}
          />

      <Card style={styles.summaryCard}>
        <View style={styles.documentIcon}>
          <Icon color={Colors.primary} icon={FileText} size={Spacing.large} />
        </View>
        <View style={styles.summaryCopy}>
          <AppText style={styles.formatText}>{cv.regionId} format</AppText>
          <AppText style={styles.description}>{getCvEditedLabel(cv.updatedAt)}</AppText>
        </View>
      </Card>

      <ActionRow
        description={cv.name}
        label="Rename CV"
        onPress={() => {
          reset({ name: cv.name });
          setRenameOpen(true);
        }}
      />

      <Button label="Edit information" onPress={() => router.navigate('/(profile)/09-hub')} />

      <ActionRow
        description={`${cv.regionId} format, ${cv.style.paperSize} paper`}
        label="Change format"
        onPress={() => setShowFormats((visible) => !visible)}
      />
      {showFormats ? (
        <View accessibilityLabel={t('Choose a CV format')} style={styles.formatOptions}>
          {formats.map((format) => (
            <Chip
              key={format}
              label={format}
              onPress={() => {
                updateCv(cv.id, { regionId: format });
                setShowFormats(false);
              }}
              selected={cv.regionId === format}
            />
          ))}
        </View>
      ) : null}

      <ActionRow
        description={styleSummary}
        label="Template and style"
        onPress={() =>
          router.push({ pathname: '/(export)/18-templates', params: { cvId: cv.id } })
        }
      />
      <ActionRow
        description={
          issueCount ? `${issueCount} ${issueCount === 1 ? 'issue' : 'issues'} to fix` : 'No issues found'
        }
        label="CV Doctor"
        onPress={() => router.push({ pathname: '/(doctor)/23-doctor', params: { cvId: cv.id } })}
      />
      <ActionRow
        description="PDF or Word"
        label="Preview and export"
        onPress={() =>
          router.push({ pathname: '/(export)/20-preview', params: { cvId: cv.id } })
        }
      />

      <View style={styles.secondaryActions}>
        <Button label="Duplicate this CV" onPress={duplicate} variant="ghost" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Delete this CV')}
          onPress={() => setDeleteOpen(true)}
          style={styles.deleteButton}>
          <AppText style={styles.deleteText}>Delete this CV</AppText>
        </Pressable>
      </View>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setDeleteOpen(false)}
        transparent
        visible={deleteOpen}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.confirmation}>
            <AppText accessibilityRole="header" style={styles.actionTitle}>
              Delete this CV?
            </AppText>
            <AppText style={styles.description}>
              This only deletes this CV. Your shared profile will remain unchanged.
            </AppText>
            <Button label="Cancel" onPress={() => setDeleteOpen(false)} variant="ghost" />
            <Button label="Delete this CV" onPress={deleteSelectedCv} />
          </Card>
        </View>
      </Modal>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setRenameOpen(false)}
        transparent
        visible={renameOpen}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.confirmation}>
            <AppText accessibilityRole="header" style={styles.actionTitle}>
              Rename CV
            </AppText>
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
            <View style={styles.modalActions}>
              <Button label="Cancel" onPress={() => setRenameOpen(false)} variant="ghost" />
              <Button disabled={!formState.isValid || formState.isSubmitting} label="Save" onPress={() => void onSaveRename()} />
            </View>
          </Card>
        </View>
      </Modal>
        </>
      )}
    </OnboardingScreen>
    </DataState>
  );
}

function ActionRow({
  description,
  label,
  onPress,
}: {
  description: string;
  label: string;
  onPress: () => void;
}) {
  const t = useTranslate();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(`${label}, ${description}`)}
      onPress={onPress}
      style={styles.actionPressable}>
      <Card style={styles.actionCard}>
        <View style={styles.actionCopy}>
          <AppText style={styles.actionTitle}>{label}</AppText>
          <AppText style={styles.description}>{description}</AppText>
        </View>
        <Icon color={Colors.mutedText} icon={ChevronRight} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.medium,
  },
  documentIcon: {
    width: Spacing.extraLarge,
    height: Spacing.extraLarge,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusSmall,
    backgroundColor: Colors.mint,
  },
  summaryCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  formatText: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actionPressable: {
    minHeight: Spacing.touchTarget,
    borderRadius: Spacing.radiusCard,
  },
  actionCard: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
  },
  actionCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  actionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  formatOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.small,
  },
  secondaryActions: {
    gap: Spacing.small,
    marginTop: Spacing.small,
  },
  deleteButton: {
    minHeight: Spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.large,
    backgroundColor: Colors.overlay,
  },
  confirmation: {
    width: '100%',
    maxWidth: 420,
    gap: Spacing.medium,
  },
  fieldContainer: {
    gap: Spacing.extraSmall,
  },
  errorText: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.small,
    justifyContent: 'flex-end',
  },
});
