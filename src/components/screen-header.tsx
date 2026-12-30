import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { ThemeToggle } from '@/components/theme-toggle';
import { Fonts, Spacing, useTheme } from '@/theme';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  rightAccessory?: ReactNode;
  onPressTitle?: () => void;
};

export function ScreenHeader({ title, subtitle, onBack, rightAccessory, onPressTitle }: ScreenHeaderProps) {
  const t = useTranslate();
  const { colors } = useTheme();

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityLabel={t('Go back')}
        accessibilityRole="button"
        onPress={onBack}
        style={[styles.backButton, { backgroundColor: colors.cardSurface }]}>
        <Icon icon={ArrowLeft} color={colors.ink} />
      </Pressable>
      <View style={styles.titleContainer}>
        {onPressTitle ? (
          <Pressable
            accessibilityLabel={t(`Rename ${title}`)}
            accessibilityRole="button"
            onPress={onPressTitle}>
            <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>{title}</AppText>
          </Pressable>
        ) : (
          <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>{title}</AppText>
        )}
        {subtitle ? <AppText style={[styles.subtitle, { color: colors.mutedText }]}>{subtitle}</AppText> : null}
      </View>
      <View style={styles.rightContainer}>
        {rightAccessory}
        <ThemeToggle />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.medium,
    minHeight: Spacing.touchTarget,
  },
  backButton: {
    width: Spacing.touchTarget,
    height: Spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
  },
  titleContainer: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  subtitle: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
});

