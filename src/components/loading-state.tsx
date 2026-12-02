import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Colors, Fonts, Spacing } from '@/theme';

type LoadingStateProps = {
  label: string;
};

export function LoadingState({ label }: LoadingStateProps) {
  const t = useTranslate();

  return (
    <View accessibilityRole="progressbar" accessibilityLabel={t(label)} style={styles.container}>
      <ActivityIndicator color={Colors.primary} size="large" />
      <AppText style={styles.label}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: Colors.pageBackground,
    flex: 1,
    gap: Spacing.sectionGap,
    justifyContent: 'center',
    padding: Spacing.screenPadding,
  },
  label: {
    color: Colors.ink,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
});
