import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Colors, Fonts, Spacing } from '@/theme';

type StatusTagProps = {
  label: string;
  status: 'success' | 'warning' | 'error' | 'neutral';
};

const statusColors = {
  success: {
    background: Colors.successSurface,
    text: Colors.darkTealText,
  },
  warning: {
    background: Colors.warningSurface,
    text: Colors.warningText,
  },
  error: {
    background: Colors.alertSurface,
    text: Colors.alertText,
  },
  neutral: {
    background: Colors.mint,
    text: Colors.ink,
  },
} as const;

export function StatusTag({ label, status }: StatusTagProps) {
  const colors = statusColors[status];

  return (
    <View style={[styles.tag, { backgroundColor: colors.background }]}>
      <AppText style={[styles.label, { color: colors.text }]}>{label}</AppText>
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
