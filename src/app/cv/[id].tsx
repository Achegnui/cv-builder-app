import { router, useLocalSearchParams } from 'expo-router';
import { ChevronRight, FileText } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppText } from '@/components/app-text';

import { Button, Card, Chip, DataState, Icon, LimitNotice, OnboardingScreen, ScreenHeader, TextField, useTranslate } from '@/components';
import { getCvEditedLabel } from '@/lib/cv-date';
import { getDoctorFindings } from '@/features/profile/doctor';
import { useCv, useProfile } from '@/data/hooks';
import type { CvFormat } from '@/store/cv-builder';
import { Fonts, Spacing, useTheme } from '@/theme';

const formats: CvFormat[] = ['US', 'UK', 'German', 'Europass', 'Academic', 'Technical'];

const cvNameSchema = z.object({
  name: z.string().trim().min(1, 'Enter a CV name.').max(60, 'CV name must be 60 characters or fewer.'),
});
type CvNameForm = z.infer<typeof cvNameSchema>;

export default function CvDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useTheme();
  const [showFormats, setShowFormats] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [contentOpen, setContentOpen] = useState(false);
  const [contentSummary, setContentSummary] = useState('');
  const [hiddenExp, setHiddenExp] = useState<string[]>([]);
  const [hiddenEdu, setHiddenEdu] = useState<string[]>([]);
  const [hiddenProj, setHiddenProj] = useState<string[]>([]);
  const [hiddenSkills, setHiddenSkills] = useState<string[]>([]);
  const [cvLimitReached, setCvLimitReached] = useState(false);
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
    setCvLimitReached(false);
    try {
      const duplicateId = await duplicateCv(cv.id);
      if (duplicateId) {
        router.replace({ pathname: '/cv/[id]', params: { id: duplicateId } });
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'cv_limit') {
        setCvLimitReached(true);
      } else {
        throw err;
      }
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

  const saveContent = async () => {
    if (!cv) return;
    await updateCv(cv.id, {
      content: {
        summary: contentSummary.trim() ? contentSummary : undefined,
        hidden: {
          experience: hiddenExp,
          education: hiddenEdu,
          projects: hiddenProj,
          skills: hiddenSkills,
        },
      },
    });
    setContentOpen(false);
  };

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
            onBack={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(tabs)/cvs');
              }
            }}
            onPressTitle={() => {
              reset({ name: cv.name });
              setRenameOpen(true);
            }}
            subtitle={`${cv.regionId} format · ${getCvEditedLabel(cv.updatedAt)}`}
            title={cv.name}
          />
          {cvLimitReached ? (
            <LimitNotice message="You have reached the Free plan limit for CVs. Upgrade to create more CVs." />
          ) : null}

      <Card style={[styles.summaryCard, { backgroundColor: colors.cardSurface }]}>
        <View style={[styles.documentIcon, { backgroundColor: colors.mint }]}>
          <Icon color={colors.primary} icon={FileText} size={Spacing.large} />
        </View>
        <View style={styles.summaryCopy}>
          <AppText style={[styles.formatText, { color: colors.ink }]}>{cv.regionId} format</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>{getCvEditedLabel(cv.updatedAt)}</AppText>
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
        description={
          cv.content?.summary || cv.content?.hidden ? 'Customized content' : 'Default (all included)'
        }
        label="Choose content"
        onPress={() => {
          setContentSummary(cv.content?.summary ?? '');
          setHiddenExp(cv.content?.hidden?.experience || []);
          setHiddenEdu(cv.content?.hidden?.education || []);
          setHiddenProj(cv.content?.hidden?.projects || []);
          setHiddenSkills(cv.content?.hidden?.skills || []);
          setContentOpen(true);
        }}
      />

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
        description={t('Download PDF export for this CV')}
        label={t('Download PDF')}
        onPress={() =>
          router.push({ pathname: '/(export)/21-export', params: { cvId: cv.id } })
        }
      />
      <ActionRow
        description={t('Create a public link for this CV')}
        label={t('Share link')}
        onPress={() =>
          router.push(`/cv/share/${cv.id}` as any)
        }
      />
      <ActionRow
        description={t('Edit profile information')}
        label={t('Edit')}
        onPress={() => router.navigate('/(profile)/09-hub')}
      />
      <ActionRow
        description={t('Draft a tailored letter for a saved job')}
        label={t('Cover letter')}
        onPress={() =>
          router.push({
            pathname: '/(coach)/55-cover-letter-editor',
            params: { cvId: cv.id },
          } as any)
        }
      />
      <ActionRow
        description={t('View and manage saved cover letters')}
        label={t('My cover letters')}
        onPress={() => router.push('/(coach)/54-cover-letters' as any)}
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
          <AppText style={[styles.deleteText, { color: colors.alertText }]}>Delete this CV</AppText>
        </Pressable>
      </View>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setDeleteOpen(false)}
        transparent
        visible={deleteOpen}>
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={[styles.confirmation, { backgroundColor: colors.cardSurface }]}>
            <AppText accessibilityRole="header" style={[styles.actionTitle, { color: colors.ink }]}>
              Delete this CV?
            </AppText>
            <AppText style={[styles.description, { color: colors.mutedText }]}>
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
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={[styles.confirmation, { backgroundColor: colors.cardSurface }]}>
            <AppText accessibilityRole="header" style={[styles.actionTitle, { color: colors.ink }]}>
              Rename CV
            </AppText>
            <Controller
              control={control}
              name="name"
              render={({ field, fieldState }) => (
                <View style={styles.fieldContainer}>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setContentOpen(false)}
        transparent
        visible={contentOpen}>
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={[styles.confirmation, { backgroundColor: colors.cardSurface, maxHeight: '80%' }]}>
            <AppText accessibilityRole="header" style={[styles.actionTitle, { color: colors.ink }]}>
              {t('Choose content')}
            </AppText>
            <AppText style={[styles.description, { color: colors.mutedText }]}>
              {t('Choose which profile items are included in this CV.')}
            </AppText>
            <TextField
              label={t('CV summary override')}
              placeholder={t('Leave blank to use profile summary')}
              value={contentSummary}
              onChangeText={setContentSummary}
              multiline
            />
            <AppText style={styles.sectionTitle}>{t('Experience')}</AppText>
            {profile.experience.map((exp) => {
              const included = !hiddenExp.includes(exp.id);
              return (
                <Pressable
                  key={exp.id}
                  onPress={() => {
                    setHiddenExp(
                      included
                        ? [...hiddenExp, exp.id]
                        : hiddenExp.filter((id) => id !== exp.id)
                    );
                  }}
                  style={styles.toggleRow}>
                  <AppText style={styles.toggleText} translate={false}>
                    {exp.title} at {exp.company}
                  </AppText>
                  <Chip label={included ? 'Included' : 'Hidden'} selected={included} />
                </Pressable>
              );
            })}
            <AppText style={styles.sectionTitle}>{t('Education')}</AppText>
            {profile.education.map((edu) => {
              const included = !hiddenEdu.includes(edu.id);
              return (
                <Pressable
                  key={edu.id}
                  onPress={() => {
                    setHiddenEdu(
                      included
                        ? [...hiddenEdu, edu.id]
                        : hiddenEdu.filter((id) => id !== edu.id)
                    );
                  }}
                  style={styles.toggleRow}>
                  <AppText style={styles.toggleText} translate={false}>
                    {edu.degree} at {edu.school}
                  </AppText>
                  <Chip label={included ? 'Included' : 'Hidden'} selected={included} />
                </Pressable>
              );
            })}
            <AppText style={styles.sectionTitle}>{t('Projects')}</AppText>
            {profile.projects.map((proj) => {
              const included = !hiddenProj.includes(proj.id);
              return (
                <Pressable
                  key={proj.id}
                  onPress={() => {
                    setHiddenProj(
                      included
                        ? [...hiddenProj, proj.id]
                        : hiddenProj.filter((id) => id !== proj.id)
                    );
                  }}
                  style={styles.toggleRow}>
                  <AppText style={styles.toggleText} translate={false}>
                    {proj.title}
                  </AppText>
                  <Chip label={included ? 'Included' : 'Hidden'} selected={included} />
                </Pressable>
              );
            })}
            <AppText style={styles.sectionTitle}>{t('Skills')}</AppText>
            {Object.values(profile.skills).flat().map((skill) => {
              const included = !hiddenSkills.includes(skill);
              return (
                <Pressable
                  key={skill}
                  onPress={() => {
                    setHiddenSkills(
                      included
                        ? [...hiddenSkills, skill]
                        : hiddenSkills.filter((s) => s !== skill)
                    );
                  }}
                  style={styles.toggleRow}>
                  <AppText style={styles.toggleText} translate={false}>
                    {skill}
                  </AppText>
                  <Chip label={included ? 'Included' : 'Hidden'} selected={included} />
                </Pressable>
              );
            })}
            <View style={styles.modalActions}>
              <Button label="Cancel" onPress={() => setContentOpen(false)} variant="ghost" />
              <Button label="Save" onPress={() => void saveContent()} />
            </View>
          </Card>
        </View>
      </Modal>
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
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(`${label}, ${description}`)}
      onPress={onPress}
      style={styles.actionPressable}>
      <Card style={[styles.actionCard, { backgroundColor: colors.cardSurface }]}>
        <View style={styles.actionCopy}>
          <AppText style={[styles.actionTitle, { color: colors.ink }]}>{label}</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>{description}</AppText>
        </View>
        <Icon color={colors.mutedText} icon={ChevronRight} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
    marginTop: Spacing.small,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.small,
    gap: Spacing.medium,
  },
  toggleText: {
    flex: 1,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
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
  },
  summaryCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  formatText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  description: {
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
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.large,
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
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.small,
    justifyContent: 'flex-end',
  },
});
