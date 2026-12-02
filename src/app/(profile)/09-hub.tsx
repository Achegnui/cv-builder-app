import { router } from 'expo-router';
import { ChevronRight, CircleCheck } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Icon, OnboardingScreen } from '@/components';
import { getProfileCompletion, getProfileSectionStatus } from '@/features/profile/completion';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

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
  const profile = useCvBuilderStore((state) => state.profile);
  const sectionStatus = getProfileSectionStatus(profile);
  const completion = getProfileCompletion(profile);
  const completedCount = Object.values(sectionStatus).filter(Boolean).length;

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <Text style={styles.title}>Your profile</Text>

      <Card style={styles.progressCard}>
        <View style={styles.progressHeading}>
          <Text style={styles.sectionTitle}>{completion}% complete</Text>
          <Text style={styles.status}>
            {completedCount === 0 ? 'Getting started' : `${completedCount} of 7 sections`}
          </Text>
        </View>
        <View
          accessibilityLabel={`${completion}% profile complete`}
          accessibilityRole="progressbar"
          accessibilityValue={{ max: 100, min: 0, now: completion }}
          style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${completion}%` }]} />
        </View>
        <Text style={styles.description}>
          {completion === 100
            ? 'Your profile sections are ready.'
            : 'Fill in sections to build a stronger profile.'}
        </Text>
      </Card>

      <View style={styles.sectionList}>
        {sections.map((section) => {
          const isComplete = sectionStatus[section.key];
          const detail = getSectionDescription(section.key, profile, section.description);

          return (
            <Pressable
              accessibilityRole="button"
              key={section.key}
              onPress={() => router.navigate(section.route)}
              style={styles.sectionPressable}>
              <Card style={styles.sectionCard}>
                <View style={styles.sectionCopy}>
                  <Text style={styles.sectionTitle}>{section.title}</Text>
                  <Text style={styles.description}>{detail}</Text>
                </View>
                {isComplete ? (
                  <View style={styles.completeStatus}>
                    <CircleCheck color={Colors.primary} size={Spacing.iconSize} />
                    <Text style={styles.completeText}>Complete</Text>
                  </View>
                ) : (
                  <View style={styles.incompleteStatus}>
                    <Text style={styles.incompleteText}>To do</Text>
                    <Icon color={Colors.mutedText} icon={ChevronRight} />
                  </View>
                )}
              </Card>
            </Pressable>
          );
        })}
      </View>
      <Button label="Design and export" onPress={() => router.push('/(export)/18-templates')} />
    </OnboardingScreen>
  );
}

function getSectionDescription(
  key: (typeof sections)[number]['key'],
  profile: ReturnType<typeof useCvBuilderStore.getState>['profile'],
  fallback: string,
) {
  switch (key) {
    case 'experience':
      return profile.experience.length
        ? `${profile.experience.length} role${profile.experience.length === 1 ? '' : 's'} added`
        : 'Not started';
    case 'projects':
      return profile.projects.length
        ? `${profile.projects.length} project${profile.projects.length === 1 ? '' : 's'} added`
        : 'Not started';
    case 'more': {
      const count = Object.values(profile.more).reduce((total, items) => total + items.length, 0);
      return count ? `${count} item${count === 1 ? '' : 's'} added` : 'Not started';
    }
    case 'skills': {
      const count = Object.values(profile.skills).reduce((total, items) => total + items.length, 0);
      return count ? `${count} skill${count === 1 ? '' : 's'} added` : 'Not started';
    }
    case 'personal':
      return profile.personal.fullName ? profile.personal.fullName : fallback;
    case 'summary':
      return profile.summary ? 'Summary added' : fallback;
    case 'education':
      return profile.education.degree ? profile.education.degree : fallback;
  }
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  title: {
    color: Colors.ink,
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
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  status: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
  progressTrack: {
    height: Spacing.small,
    overflow: 'hidden',
    borderRadius: Spacing.radiusSmall,
    backgroundColor: Colors.cardBorder,
  },
  progressFill: {
    height: '100%',
    borderRadius: Spacing.radiusSmall,
    backgroundColor: Colors.primary,
  },
  description: {
    color: Colors.mutedText,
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
    color: Colors.darkTealText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
  incompleteText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
});
