import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Colors, Fonts, Spacing } from '@/theme';

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <AppText accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      {description ? <AppText style={styles.description}>{description}</AppText> : null}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Colors.cardSurface,
    borderColor: Colors.cardBorder,
    borderRadius: Spacing.radiusCard,
    borderWidth: Spacing.hairline,
    gap: Spacing.small,
    padding: Spacing.sectionGap,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
    textAlign: 'center',
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
});
