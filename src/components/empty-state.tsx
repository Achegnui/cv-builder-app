import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Fonts, Spacing, useTheme } from '@/theme';

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.cardSurface, borderColor: colors.cardBorder }]}>
      <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>
        {title}
      </AppText>
      {description ? <AppText style={[styles.description, { color: colors.mutedText }]}>{description}</AppText> : null}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: Spacing.radiusCard,
    borderWidth: Spacing.hairline,
    gap: Spacing.small,
    padding: Spacing.sectionGap,
  },
  title: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
    textAlign: 'center',
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
});

