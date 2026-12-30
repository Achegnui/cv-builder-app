import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Fonts, Spacing, useTheme } from '@/theme';

type StatusTagProps = {
  label: string;
  status: 'success' | 'warning' | 'error' | 'neutral';
};

export function StatusTag({ label, status }: StatusTagProps) {
  const { colors } = useTheme();

  const statusColors = {
    success: {
      background: colors.successSurface,
      text: colors.tealText,
    },
    warning: {
      background: colors.warningSurface,
      text: colors.warningText,
    },
    error: {
      background: colors.alertSurface,
      text: colors.alertText,
    },
    neutral: {
      background: colors.mint,
      text: colors.ink,
    },
  } as const;

  const currentColors = statusColors[status];

  return (
    <View style={[styles.tag, { backgroundColor: currentColors.background }]}>
      <AppText style={[styles.label, { color: currentColors.text }]}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    minHeight: Spacing.touchTarget,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: Spacing.medium,
    borderRadius: Spacing.radiusPill,
  },
  label: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
});

