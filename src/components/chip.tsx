import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Fonts, Spacing, useTheme } from '@/theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: PressableProps['onPress'];
  translate?: boolean;
};

export function Chip({ label, selected = false, onPress, translate = true }: ChipProps) {
  const t = useTranslate();
  const { colors } = useTheme();

  const content = (
    <View style={[styles.chip, selected ? { borderColor: colors.mint, backgroundColor: colors.mint } : { borderColor: colors.cardBorder, backgroundColor: colors.cardSurface }]}>
      <AppText
        style={[styles.label, selected ? { color: colors.tealText } : { color: colors.ink }]}
        translate={translate}>
        {label}
      </AppText>
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      accessibilityLabel={translate ? t(label) : label}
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
  label: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
});

