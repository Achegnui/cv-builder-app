import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader, StatusTag, TextField, useTranslate } from '@/components';
import { useJobMatch, type JobFitMatch } from '@/features/jobfit/matching';
import { useJobs, useProfile, useVault, useCvs } from '@/data/hooks';
import { useCvBuilderStore } from '@/store/cv-builder';
import { applyCvContent } from '@/features/cv/content';
import { Fonts, Spacing, useTheme } from '@/theme';

const matchGroups: {
  title: string;
  strength: JobFitMatch['strength'];
  status: 'success' | 'warning' | 'error';
}[] = [
  { title: 'Strong match', strength: 'strong', status: 'success' },
  { title: 'Partial match', strength: 'partial', status: 'warning' },
  { title: 'Gap', strength: 'gap', status: 'error' },
];

export default function GapReportScreen() {
  const { colors } = useTheme();
  const { activeJob, updateJob } = useJobs();
  const { cvs } = useCvs();
  const posting = activeJob?.text ?? '';
  const [isEditing, setIsEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(activeJob?.title ?? '');
  const [textDraft, setTextDraft] = useState(activeJob?.text ?? '');
  const jobFitCvId = useCvBuilderStore((state) => state.jobFitCvId);
  const setJobFitCvId = useCvBuilderStore((state) => state.setJobFitCvId);

  const { profile } = useProfile();
  const { vaultFacts } = useVault();
  const t = useTranslate();

  const selectedCvId = jobFitCvId || cvs[0]?.id || '';
  const selectedCv = cvs.find((c) => c.id === selectedCvId) || cvs[0];
  const filteredProfile = useMemo(
    () => applyCvContent(profile, selectedCv?.content),
    [profile, selectedCv?.content],
  );

  const hasRealDescription = Boolean(
    activeJob?.text &&
    activeJob.text.trim().length > 0 &&
    activeJob.text.trim() !== (activeJob.title || '').trim()
  );

  const { matches, score, estimateLabel, status, retry } = useJobMatch(
    hasRealDescription ? (activeJob?.text ?? posting) : '',
    filteredProfile,
    vaultFacts,
  );

  const hasSameContent = useMemo(() => {
    if (cvs.length <= 1) return false;
    const currentContentJson = JSON.stringify(selectedCv?.content || {});
    return cvs.every((cv) => JSON.stringify(cv.content || {}) === currentContentJson);
  }, [cvs, selectedCv]);

  const handleSaveJob = async () => {
    if (!activeJob) return;
    await updateJob(activeJob.id, { title: titleDraft, text: textDraft });
    setIsEditing(false);
  };

  if (!posting && !activeJob) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title="Match report" />
        <Button
          label={t('Open job tracker')}
          onPress={() => router.push('/(jobfit)/56-job-tracker' as any)}
          variant="ghost"
        />
        <AppText style={[styles.bodyText, { color: colors.mutedText }]}>Paste a job posting to see its evidence-backed match report.</AppText>
        <Button label="Paste a job posting" onPress={() => router.replace('/(jobfit)/27-paste')} />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Match report" />

      <Card>
        <View style={styles.groupHeader}>
          <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{activeJob?.title || 'Saved job'}</AppText>
          <Button
            label={isEditing ? 'Cancel' : 'Edit job'}
            onPress={() => {
              setTitleDraft(activeJob?.title ?? '');
              setTextDraft(activeJob?.text ?? '');
              setIsEditing(!isEditing);
            }}
            variant="ghost"
          />
        </View>
        {isEditing ? (
          <View style={styles.editForm}>
            <TextField
              label="Job title"
              onChangeText={setTitleDraft}
              value={titleDraft}
            />
            <TextField
              label="Job description"
              multiline
              onChangeText={setTextDraft}
              style={styles.descInput}
              textAlignVertical="top"
              value={textDraft}
            />
            <Button label="Update job & re-run match" onPress={() => void handleSaveJob()} />
          </View>
        ) : null}
      </Card>

      <Card>
        <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Select CV</AppText>
        <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
          {selectedCv ? `${t('Using CV:')} ${selectedCv.name}` : 'No CV selected'}
        </AppText>
        <View style={styles.cvPickerRow}>
          {cvs.map((cv) => {
            const isSelected = (selectedCv?.id ?? selectedCvId) === cv.id;
            return (
              <Pressable
                key={cv.id}
                onPress={() => setJobFitCvId(cv.id)}
                style={[
                  styles.cvChip,
                  { backgroundColor: colors.pageBackground, borderColor: colors.cardBorder },
                  isSelected && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}>
                <AppText style={[
                  styles.cvChipText,
                  { color: colors.ink },
                  isSelected && { color: colors.cardSurface, fontFamily: Fonts.family.bodySemibold },
                ]}>
                  {cv.name}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {hasSameContent ? (
          <AppText style={[styles.noteText, { color: colors.mutedText }]}>
            {t('Your CVs have the same content. Use Choose content to make them differ.')}
          </AppText>
        ) : null}
      </Card>

      {status === 'error' ? (
        <Card>
          <Button label={t('Retry')} onPress={retry} variant="ghost" />
        </Card>
      ) : null}

      {!hasRealDescription ? (
        <Card>
          <AppText style={[styles.bodyText, { color: colors.mutedText }]}>{t('Add the job description to compare')}</AppText>
          <Button label={t('Edit job')} onPress={() => {
            setTitleDraft(activeJob?.title ?? '');
            setTextDraft(activeJob?.text ?? '');
            setIsEditing(true);
          }} />
        </Card>
      ) : (
        <>
          <AppText style={[styles.bodyText, { color: colors.mutedText }]}>{t('Local keyword comparison · evidence shown for each word')} ({t(estimateLabel)})</AppText>
          {matchGroups.map((group) => {
            const groupMatches = matches.filter((match: JobFitMatch) => match.strength === group.strength);

            return (
              <Card key={group.strength}>
                <View style={styles.groupHeader}>
                  <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{group.title}</AppText>
                  <StatusTag label={`${groupMatches.length}`} status={group.status} />
                </View>
                {groupMatches.length ? (
                  groupMatches.map((match: JobFitMatch) => (
                    <View key={match.keyword} style={styles.match}>
                      <AppText style={[styles.keyword, { color: colors.ink }]} translate={false}>{match.keyword}</AppText>
                      {match.evidence.length ? (
                        match.evidence.map((evidence: string) => (
                          <AppText key={evidence} style={[styles.evidence, { color: colors.mutedText }]} translate={false}>
                            {formatEvidence(evidence, t)}
                          </AppText>
                        ))
                      ) : (
                        <AppText style={[styles.evidence, { color: colors.mutedText }]}>No matching evidence in your profile or verified vault.</AppText>
                      )}
                    </View>
                  ))
                ) : (
                  <AppText style={[styles.evidence, { color: colors.mutedText }]}>No keywords in this group.</AppText>
                )}
              </Card>
            );
          })}
          {!matches.length ? (
            <Card>
              <AppText style={[styles.evidence, { color: colors.mutedText }]}>No keywords were found in this posting to compare.</AppText>
            </Card>
          ) : null}
        </>
      )}
      <Button label="See fit check" onPress={() => router.replace('/(jobfit)/29-fit-check')} />
    </OnboardingScreen>
  );
}

function formatEvidence(evidence: string, t: (text: string) => string) {
  const separator = evidence.indexOf(': ');
  if (separator < 0) {
    return evidence;
  }
  const source = evidence.slice(0, separator);
  return `${t(`${source}:`)} ${evidence.slice(separator + 2)}`;
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
  },
  sectionTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  bodyText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  match: {
    gap: Spacing.extraSmall,
  },
  keyword: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  evidence: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  editForm: {
    gap: Spacing.medium,
    marginTop: Spacing.medium,
  },
  descInput: {
    minHeight: Spacing.inputHeight * 3,
  },
  cvPickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.small,
    marginTop: Spacing.small,
  },
  cvChip: {
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    borderRadius: Spacing.radiusPill,
    borderWidth: 1,
  },
  cvChipSelected: {},
  cvChipText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  cvChipTextSelected: {},
  noteText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
    fontStyle: 'italic',
    marginTop: Spacing.small,
  },
});
