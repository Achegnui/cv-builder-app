import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Fonts, Spacing, useTheme } from '@/theme';

type ErrorStateProps = {
  title?: string;
  description?: string;
  onRetry: () => void;
};

export function ErrorState({
  title = 'Something went wrong',
  description = 'An unexpected error occurred. Please try again.',
  onRetry,
}: ErrorStateProps) {
  const { colors } = useTheme();

  return (
    <View accessibilityRole="alert" style={[styles.container, { backgroundColor: colors.pageBackground }]}>
      <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>
        {title}
      </AppText>
      <AppText style={[styles.description, { color: colors.mutedText }]}>{description}</AppText>
      <Button label="Try again" onPress={onRetry} />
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
  title: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
    textAlign: 'center',
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    textAlign: 'center',
  },
});

