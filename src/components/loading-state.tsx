import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Fonts, Spacing, useTheme } from '@/theme';

type LoadingStateProps = {
  label: string;
};

export function LoadingState({ label }: LoadingStateProps) {
  const t = useTranslate();
  const { colors } = useTheme();

  return (
    <View accessibilityRole="progressbar" accessibilityLabel={t(label)} style={[styles.container, { backgroundColor: colors.pageBackground }]}>
      <ActivityIndicator color={colors.primaryButton} size="large" />
      <AppText style={[styles.label, { color: colors.ink }]}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    gap: Spacing.sectionGap,
    justifyContent: 'center',
    padding: Spacing.screenPadding,
  },
  label: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
});

