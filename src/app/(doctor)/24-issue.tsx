import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import {
  Button,
  Card,
  OnboardingScreen,
  ScreenHeader,
  StatusTag,
  TextField,
  useTranslate,
} from '@/components';
import {
  applyDoctorFix,
  getDoctorFindings,
  isValidCvDate,
} from '@/features/profile/doctor';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Fonts, Spacing, useTheme } from '@/theme';

type DateCorrections = {
  start: string;
  end: string;
  laterStart: string;
};

export default function IssueScreen() {
  const { colors } = useTheme();
  const { issueId } = useLocalSearchParams<{ issueId?: string }>();
  const profile = useCvBuilderStore((state) => state.profile);
  const updateProfile = useCvBuilderStore((state) => state.updateProfile);
  const t = useTranslate();
  const findings = useMemo(() => getDoctorFindings(profile), [profile]);
  const finding = findings.find((item) => item.id === issueId);
  const [dateEdits, setDateEdits] = useState<{
    findingId: string;
    values: DateCorrections;
  } | null>(null);
  const [dateError, setDateError] = useState<{ findingId: string; message: string } | null>(null);
  const roles = useMemo(
    () =>
      finding?.roleIds
        .map((id) => profile.experience.find((role) => role.id === id))
        .filter((role) => role !== undefined) ?? [],
    [finding, profile.experience],
  );
  const dates =
    dateEdits && dateEdits.findingId === finding?.id
      ? dateEdits.values
      : { start: roles[0]?.start ?? '', end: roles[0]?.end ?? '', laterStart: roles[1]?.start ?? '' };
  const error = dateError && finding?.id === dateError.findingId ? dateError.message : '';

  if (!finding) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title="Issue details" />
        <AppText style={[styles.bodyText, { color: colors.mutedText }]}>This issue has already been fixed or could not be found.</AppText>
        <Button label="Back to CV Doctor" onPress={() => router.replace('/(doctor)/23-doctor')} />
      </OnboardingScreen>
    );
  }

  const updateDate = (field: keyof DateCorrections, value: string) => {
    setDateEdits({ findingId: finding.id, values: { ...dates, [field]: value } });
    setDateError(null);
  };

  const showDateError = (message: string) => {
    setDateError({ findingId: finding.id, message });
  };

  const applyQuickFix = () => {
    updateProfile(applyDoctorFix(profile, finding));
    router.back();
  };

  const saveDateFix = () => {
    const [firstRole, secondRole] = roles;
    if (!firstRole) {
      showDateError('The experience entry could not be found.');
      return;
    }
    if (
      !isValidCvDate(dates.start) ||
      !isValidCvDate(dates.end, true) ||
      (finding.kind === 'overlapping-dates' &&
        (!dates.end.trim() || !dates.laterStart.trim() || !isValidCvDate(dates.laterStart)))
    ) {
      showDateError('Enter valid dates before saving your correction.');
      return;
    }

    const correctedProfile = {
      ...profile,
      experience: profile.experience.map((role) => {
        if (role.id === firstRole.id) {
          return {
            ...role,
            start: dates.start,
            end: dates.end,
          };
        }
        if (finding.kind === 'overlapping-dates' && secondRole && role.id === secondRole.id) {
          return { ...role, start: dates.laterStart };
        }
        return role;
      }),
    };

    const stillHasIssue = getDoctorFindings(correctedProfile).some((item) => {
      if (item.kind !== finding.kind) {
        return false;
      }
      return finding.roleIds.every((id) => item.roleIds.includes(id));
    });

    if (stillHasIssue) {
      showDateError('Enter valid dates that remove the date problem, then try again.');
      return;
    }

    updateProfile(correctedProfile);
    router.back();
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Issue details" />
      <StatusTag label="Needs a fix" status="error" />
      <AppText style={[styles.title, { color: colors.ink }]}>{finding.title}</AppText>
      <AppText style={[styles.bodyText, { color: colors.mutedText }]}>{finding.description}</AppText>

      <Card>
        <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Where</AppText>
        {finding.kind === 'gpa-classification' ? (
          (() => {
            const edu = finding.roleIds[0] ? profile.education.find((e) => e.id === finding.roleIds[0]) : profile.education[0];
            return (
              <AppText style={[styles.bodyText, { color: colors.mutedText }]} translate={false}>
                {`${t('Education')} · ${t('GPA')}: ${edu?.gpa ?? ''}`}
              </AppText>
            );
          })()
        ) : finding.kind === 'mixed-date-formats' ? (
          <AppText style={[styles.bodyText, { color: colors.mutedText }]}>
            Experience dates use different formats. For example, 2023-07 and Jul 2023.
          </AppText>
        ) : (
          roles.map((role) => (
            <AppText key={role.id} style={[styles.bodyText, { color: colors.mutedText }]} translate={false}>
              {`${role.title || t('Experience')} ${t('at')} ${role.company || t('company')} (${role.start || t('No start')} ${t('to')} ${role.end || t('Present')})`}
            </AppText>
          ))
        )}
      </Card>

      <Card style={[styles.hint, { backgroundColor: colors.mint, borderColor: colors.mint }]}>
        <AppText style={[styles.hintText, { color: colors.darkTealText }]}>{finding.summary}</AppText>
      </Card>

      {finding.kind === 'invalid-dates' ? (
        <View style={styles.dateFields}>
          <TextField
            label="Start date (YYYY-MM or Mon YYYY)"
            onChangeText={(start) => updateDate('start', start)}
            value={dates.start}
          />
          <TextField
            label="End date (leave blank if current)"
            onChangeText={(end) => updateDate('end', end)}
            value={dates.end}
          />
          {error ? (
            <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
              {error}
            </AppText>
          ) : null}
          <Button label={finding.fixLabel} onPress={saveDateFix} />
        </View>
      ) : finding.kind === 'overlapping-dates' ? (
        <View style={styles.dateFields}>
          <TextField
            label="Earlier role end date"
            onChangeText={(end) => updateDate('end', end)}
            value={dates.end}
          />
          <TextField
            label="Later role start date"
            onChangeText={(laterStart) => updateDate('laterStart', laterStart)}
            value={dates.laterStart}
          />
          {error ? (
            <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
              {error}
            </AppText>
          ) : null}
          <Button label={finding.fixLabel} onPress={saveDateFix} />
        </View>
      ) : (
        <Button label={finding.fixLabel} onPress={applyQuickFix} />
      )}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  sectionTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  bodyText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  hint: {},
  hintText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  dateFields: {
    gap: Spacing.sectionGap,
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
