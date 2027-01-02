import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight, FileText } from 'lucide-react-native';

import { AppText } from '@/components/app-text';
import { Button, Card, DataState, EmptyState, Icon, OnboardingScreen, ScreenHeader, useTranslate } from '@/components';
import { useCoverLetters, useEntitlement } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function CoverLettersScreen() {
  const { colors } = useTheme();
  const t = useTranslate();
  const { isActive } = useEntitlement();
  const { coverLetters, loading, error, refetch } = useCoverLetters();

  if (!isActive) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title={t('Cover letters')} />
        <Card>
          <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>Pro feature</AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]}>
            Cover letters are available with an active Pro pass.
          </AppText>
        </Card>
        <Button label="Upgrade to Pro" onPress={() => router.push('/(account)/33-pricing')} />
      </OnboardingScreen>
    );
  }

  return (
    <DataState loading={loading} error={error} onRetry={refetch}>
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title={t('Cover letters')} />
        {coverLetters.length === 0 ? (
          <EmptyState
            title="No cover letters yet"
            description="Choose a saved job and CV to create one."
            action={
              <Button
                label="New cover letter"
                onPress={() => router.push({ pathname: '/(coach)/55-cover-letter-editor' as any })}
              />
            }
          />
        ) : (
          <View style={styles.list}>
            {coverLetters.map((letter) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t(letter.title)}
                key={letter.id}
                onPress={() =>
                  router.push({
                    pathname: '/(coach)/55-cover-letter-editor' as any,
                    params: { id: letter.id },
                  })
                }
                style={[styles.row, { borderColor: colors.cardBorder, backgroundColor: colors.cardSurface }]}>
                <View style={[styles.iconBox, { backgroundColor: colors.mint }]}>
                  <Icon icon={FileText} color={colors.primary} />
                </View>
                <View style={styles.rowCopy}>
                  <AppText style={[styles.rowTitle, { color: colors.ink }]} translate={false}>{letter.title}</AppText>
                  <AppText style={[styles.description, { color: colors.mutedText }]} translate={false}>
                    {letter.language === 'fr' ? 'Français' : 'English'}
                  </AppText>
                </View>
                <Icon icon={ChevronRight} color={colors.mutedText} />
              </Pressable>
            ))}
            <Button
              label="New cover letter"
              onPress={() => router.push({ pathname: '/(coach)/55-cover-letter-editor' as any })}
            />
          </View>
        )}
      </OnboardingScreen>
    </DataState>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.sectionGap },
  title: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  description: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  list: { gap: Spacing.medium },
  row: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.medium,
    borderWidth: Spacing.hairline,
    borderRadius: Spacing.radiusCard,
    padding: Spacing.medium,
  },
  iconBox: {
    width: Spacing.extraLarge,
    height: Spacing.extraLarge,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusSmall,
  },
  rowCopy: { flex: 1, gap: Spacing.extraSmall },
  rowTitle: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
});
