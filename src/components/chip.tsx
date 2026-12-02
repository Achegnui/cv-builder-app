import { Pressable, StyleSheet, Text, View, type PressableProps } from 'react-native';

import { Colors, Fonts, Spacing } from '@/theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: PressableProps['onPress'];
};

export function Chip({ label, selected = false, onPress }: ChipProps) {
  const content = (
    <View style={[styles.chip, selected ? styles.selected : styles.unselected]}>
      <Text style={[styles.label, selected ? styles.selectedLabel : styles.unselectedLabel]}>
        {label}
      </Text>
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.touchTarget}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touchTarget: {
    minHeight: Spacing.touchTarget,
    justifyContent: 'center',
  },
  chip: {
    minHeight: Spacing.chipHeight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sectionGap,
    borderRadius: Spacing.radiusPill,
    borderWidth: Spacing.hairline,
  },
  selected: {
    borderColor: Colors.mint,
    backgroundColor: Colors.mint,
  },
  unselected: {
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.cardSurface,
  },
  label: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  selectedLabel: {
    color: Colors.darkTealText,
  },
  unselectedLabel: {
    color: Colors.ink,
  },
});
