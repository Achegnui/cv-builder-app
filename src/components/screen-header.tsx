import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { Colors, Fonts, Spacing } from '@/theme';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  rightAccessory?: ReactNode;
  onPressTitle?: () => void;
};

export function ScreenHeader({ title, subtitle, onBack, rightAccessory, onPressTitle }: ScreenHeaderProps) {
  const t = useTranslate();

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityLabel={t('Go back')}
        accessibilityRole="button"
        onPress={onBack}
        style={styles.backButton}>
        <Icon icon={ArrowLeft} color={Colors.ink} />
      </Pressable>
      <View style={styles.titleContainer}>
        {onPressTitle ? (
          <Pressable
            accessibilityLabel={t(`Rename ${title}`)}
            accessibilityRole="button"
            onPress={onPressTitle}>
            <AppText accessibilityRole="header" style={styles.title}>{title}</AppText>
          </Pressable>
        ) : (
          <AppText accessibilityRole="header" style={styles.title}>{title}</AppText>
        )}
        {subtitle ? <AppText style={styles.subtitle}>{subtitle}</AppText> : null}
      </View>
      {rightAccessory}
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
    backgroundColor: Colors.cardSurface,
  },
  titleContainer: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  subtitle: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
