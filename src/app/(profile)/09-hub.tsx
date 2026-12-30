import { router } from 'expo-router';
import { ChevronRight, CircleCheck } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, DataState, Icon, OnboardingScreen, useTranslate } from '@/components';
import { getProfileCompletion, getProfileSectionStatus } from '@/features/profile/completion';
import { CvProfile } from '@/features/profile/types';
import { useProfile } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

const sections = [
  {
    key: 'personal',
    title: 'Personal info',
    description: 'Name, contact, links',
    route: '/(profile)/10-personal',
  },
  {
    key: 'summary',
    title: 'Summary',
    description: 'Your professional introduction',
    route: '/(profile)/11-summary',
  },
  {
    key: 'experience',
    title: 'Experience',
    description: 'Roles and results',
    route: '/(profile)/12-experience',
  },
  {
    key: 'education',
    title: 'Education',
    description: 'Degree and school',
    route: '/(profile)/14-education',
  },
  {
    key: 'skills',
    title: 'Skills',
    description: 'Grouped skills',
    route: '/(profile)/15-skills',
  },
  {
    key: 'projects',
    title: 'Projects',
    description: 'Stack, link and results',
    route: '/(profile)/16-projects',
  },
  {
    key: 'more',
    title: 'More sections',
    description: 'Certifications, awards and more',
    route: '/(profile)/17-more-sections',
  },
] as const;

export default function ProfileHubScreen() {
  const { colors } = useTheme();
  const { profile, loading, error, refetch } = useProfile();
  const sectionStatus = getProfileSectionStatus(profile);
  const completion = getProfileCompletion(profile);
  const completedCount = Object.values(sectionStatus).filter(Boolean).length;
  const t = useTranslate();

  return (
    <DataState loading={loading} error={error} onRetry={refetch}>
      <OnboardingScreen contentStyle={styles.content}>
        <AppText style={[styles.title, { color: colors.ink }]}>Your profile</AppText>

        <Card style={styles.progressCard}>
          <View style={styles.progressHeading}>
            <AppText accessibilityRole="header" style={[styles.sectionTitle, { color: colors.ink }]}>
              {completion}% complete
            </AppText>
            <AppText style={[styles.status, { color: colors.mutedText }]}>
              {completedCount === 0 ? 'Getting started' : `${completedCount} of 7 sections`}
            </AppText>
          </View>
          <View
            accessibilityLabel={t(`${completion}% profile complete`)}
            accessibilityRole="progressbar"
            accessibilityValue={{ max: 100, min: 0, now: completion }}
            style={[styles.progressTrack, { backgroundColor: colors.cardBorder }]}>
            <View style={[styles.progressFill, { width: `${completion}%`, backgroundColor: colors.primary }]} />
          </View>
          <AppText style={[styles.description, { color: colors.mutedText }]}>
            {completion === 100
              ? 'Your profile sections are ready.'
              : 'Fill in sections to build a stronger profile.'}
          </AppText>
        </Card>

        <View style={styles.sectionList}>
          {sections.map((section) => {
            const isComplete = sectionStatus[section.key];
            const detail = getSectionDescription(section.key, profile, section.description, t);

            return (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t(section.title)}
                key={section.key}
                onPress={() => router.navigate(section.route)}
                style={styles.sectionPressable}>
                <Card style={styles.sectionCard}>
                  <View style={styles.sectionCopy}>
                    <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{section.title}</AppText>
                    <AppText style={[styles.description, { color: colors.mutedText }]} translate={false}>{detail}</AppText>
                  </View>
                  {isComplete ? (
                    <View style={styles.completeStatus}>
                      <CircleCheck color={colors.primary} size={Spacing.iconSize} />
                      <AppText style={[styles.completeText, { color: colors.darkTealText }]}>Complete</AppText>
                    </View>
                  ) : (
                    <View style={styles.incompleteStatus}>
                      <AppText style={[styles.incompleteText, { color: colors.mutedText }]}>To do</AppText>
                      <Icon color={colors.mutedText} icon={ChevronRight} />
                    </View>
                  )}
                </Card>
              </Pressable>
            );
          })}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('Import from a CV')}
            onPress={() => router.push({ pathname: '/(welcome)/44-import-choice', params: { from: 'hub' } } as any)}
            style={styles.sectionPressable}>
            <Card style={styles.sectionCard}>
              <View style={styles.sectionCopy}>
                <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Import from a CV</AppText>
                <AppText style={[styles.description, { color: colors.mutedText }]} translate={false}>Fill your profile from an old CV</AppText>
              </View>
              <View style={styles.incompleteStatus}>
                <Icon color={colors.mutedText} icon={ChevronRight} />
              </View>
            </Card>
          </Pressable>
        </View>
        <Button label="Design and export" onPress={() => router.push('/(export)/18-templates')} />
      </OnboardingScreen>
    </DataState>
  );
}

function getSectionDescription(
  key: (typeof sections)[number]['key'],
  profile: CvProfile,
  fallback: string,
  t: (text: string) => string,
) {
  switch (key) {
    case 'experience':
      return profile.experience.length
        ? t(`${profile.experience.length} role${profile.experience.length === 1 ? '' : 's'} added`)
        : t('Not started');
    case 'projects':
      return profile.projects.length
        ? t(`${profile.projects.length} project${profile.projects.length === 1 ? '' : 's'} added`)
        : t('Not started');
    case 'more': {
      const count = Object.values(profile.more).reduce((total, items) => total + items.length, 0);
      return count ? t(`${count} item${count === 1 ? '' : 's'} added`) : t('Not started');
    }
    case 'skills': {
      const count = Object.values(profile.skills).reduce((total, items) => total + items.length, 0);
      return count ? t(`${count} skill${count === 1 ? '' : 's'} added`) : t('Not started');
    }
    case 'personal':
      return profile.personal.fullName || t(fallback);
    case 'summary':
      return profile.summary ? t('Summary added') : t(fallback);
    case 'education':
      return profile.education.length
        ? t(`${profile.education.length} entr${profile.education.length === 1 ? 'y' : 'ies'} added`)
        : t(fallback);
  }
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  progressCard: {
    gap: Spacing.small,
  },
  progressHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.small,
  },
  sectionTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  status: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
  progressTrack: {
    height: Spacing.small,
    overflow: 'hidden',
    borderRadius: Spacing.radiusSmall,
  },
  progressFill: {
    height: '100%',
    borderRadius: Spacing.radiusSmall,
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  sectionList: {
    gap: Spacing.medium,
  },
  sectionPressable: {
    minHeight: Spacing.touchTarget,
  },
  sectionCard: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  completeStatus: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.extraSmall,
  },
  incompleteStatus: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.extraSmall,
  },
  completeText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
  incompleteText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
});
