import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { Spacing, useTheme } from '@/theme';

type CardProps = ViewProps & {
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, style, ...viewProps }: CardProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.cardSurface, borderColor: colors.cardBorder }, style]} {...viewProps}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.sectionGap,
    padding: Spacing.sectionGap,
    borderRadius: Spacing.radiusCard,
    borderWidth: Spacing.hairline,
  },
});

