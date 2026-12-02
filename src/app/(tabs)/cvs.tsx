import { router } from 'expo-router';
import { FileText, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Icon, OnboardingScreen, StatusTag } from '@/components';
import { useCvBuilderStore, type Cv } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function CvsScreen() {
  const cvs = useCvBuilderStore((state) => state.cvs);

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <Text style={styles.title}>My CVs</Text>
      {cvs.map((cv) => (
        <CvCard key={cv.id} cv={cv} />
      ))}
      <Pressable
        accessibilityLabel="Create a new CV"
        accessibilityRole="button"
        onPress={() => router.navigate('/(home)/08-new-cv')}
        style={styles.newCvButton}>
        <Icon icon={Plus} color={Colors.cardSurface} />
      </Pressable>
    </OnboardingScreen>
  );
}

function CvCard({ cv }: { cv: Cv }) {
  const status =
    cv.status === 'healthy'
      ? { label: 'Healthy', status: 'success' as const }
      : cv.status === 'issues'
        ? { label: `${cv.issueCount ?? 0} issues`, status: 'warning' as const }
        : { label: 'In progress', status: 'neutral' as const };

  return (
    <Card style={styles.cvCard}>
      <View style={styles.cvInfo}>
        <View style={styles.documentIcon}>
          <Icon icon={FileText} color={Colors.primary} size={Spacing.large} />
        </View>
        <View style={styles.cvCopy}>
          <Text style={styles.cvTitle}>{cv.title}</Text>
          <Text style={styles.mutedText}>{cv.format} format</Text>
          <Text style={styles.mutedText}>{cv.editedLabel}</Text>
        </View>
      </View>
      <StatusTag label={status.label} status={status.status} />
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: Spacing.extraLarge,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  cvCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
  },
  cvInfo: {
    flex: 1,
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
  cvCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  cvTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  mutedText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  newCvButton: {
    position: 'absolute',
    right: Spacing.screenPadding,
    bottom: Spacing.large,
    width: Spacing.buttonHeight,
    height: Spacing.buttonHeight,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
    backgroundColor: Colors.primary,
    elevation: Spacing.small,
  },
});
