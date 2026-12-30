import { router } from 'expo-router';
import { ChevronRight, FileText, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, DataState, EmptyState, Icon, OnboardingScreen, StatusTag, useTranslate } from '@/components';
import { getCvEditedLabel } from '@/lib/cv-date';
import { useCvs } from '@/data/hooks';
import type { Cv } from '@/store/cv-builder';
import { Fonts, Spacing, useTheme } from '@/theme';

const sampleStatuses: Record<string, { label: string; status: 'success' | 'warning' }> = {
  'cv-remote-junior-dev': { label: 'Healthy', status: 'success' },
  'cv-masters-application': { label: '3 issues', status: 'warning' },
};

export default function CvsScreen() {
  const { colors } = useTheme();
  const { cvs, loading, error, refetch } = useCvs();
  const t = useTranslate();

  return (
    <DataState loading={loading} error={error} onRetry={refetch}>
      <OnboardingScreen contentStyle={styles.content}>
        <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>My CVs</AppText>
        {cvs.length === 0 ? (
          <EmptyState
            action={<Button label="Create a new CV" onPress={() => router.navigate('/(home)/08-new-cv')} />}
            description="Create your first CV to see it here."
            title="No CVs yet"
          />
        ) : null}
        {cvs.map((cv) => (
          <CvCard key={cv.id} cv={cv} />
        ))}
        <Pressable
          accessibilityHint={t('Start a CV using your saved profile information.')}
          accessibilityLabel={t('Create a new CV')}
          accessibilityRole="button"
          onPress={() => router.navigate('/(home)/08-new-cv')}
          style={[styles.newCvButton, { backgroundColor: colors.primary }]}>
          <Icon icon={Plus} color={colors.cardSurface} />
        </Pressable>
      </OnboardingScreen>
    </DataState>
  );
}

function CvCard({ cv }: { cv: Cv }) {
  const { colors } = useTheme();
  const status = sampleStatuses[cv.id];
  const t = useTranslate();

  return (
    <Card style={styles.cvCardContainer}>
      <Pressable
        accessibilityHint={t('Open this CV')}
        accessibilityLabel={t(`${cv.name}, ${cv.regionId} format, ${getCvEditedLabel(cv.updatedAt)}`)}
        accessibilityRole="button"
        onPress={() => router.navigate(`/cv/${cv.id}`)}
        style={styles.cvPressable}>
        <View style={styles.cvInfo}>
          <View style={[styles.documentIcon, { backgroundColor: colors.mint }]}>
            <Icon icon={FileText} color={colors.primary} size={Spacing.large} />
          </View>
          <View style={styles.cvCopy}>
            <AppText style={[styles.cvTitle, { color: colors.ink }]}>{cv.name}</AppText>
            <AppText style={[styles.mutedText, { color: colors.mutedText }]}>{cv.regionId} format</AppText>
            <AppText style={[styles.mutedText, { color: colors.mutedText }]}>{getCvEditedLabel(cv.updatedAt)}</AppText>
          </View>
        </View>
        <View style={styles.cardMeta}>
          {status ? <StatusTag label={status.label} status={status.status} /> : null}
          <Icon color={colors.mutedText} icon={ChevronRight} />
        </View>
      </Pressable>
      <View style={styles.cardActions}>
        <Button
          label={t('Download PDF')}
          onPress={() => router.push({ pathname: '/(export)/21-export', params: { cvId: cv.id } })}
          variant="ghost"
        />
        <Button
          label={t('Edit')}
          onPress={() => router.navigate('/(profile)/09-hub')}
          variant="ghost"
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: Spacing.extraLarge,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  cvCardContainer: {
    gap: Spacing.small,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.small,
  },
  cvCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
  },
  cvPressable: {
    minHeight: Spacing.touchTarget,
    borderRadius: Spacing.radiusCard,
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
  },
  cvCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
  cvTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  mutedText: {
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
    elevation: Spacing.small,
  },
});
