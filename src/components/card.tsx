import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { Colors, Spacing } from '@/theme';

type CardProps = ViewProps & {
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, style, ...viewProps }: CardProps) {
  return (
    <View style={[styles.card, style]} {...viewProps}>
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
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.cardSurface,
  },
});
