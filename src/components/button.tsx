import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Fonts, Spacing, useTheme } from '@/theme';

type ButtonProps = {
  label: string;
  onPress: PressableProps['onPress'];
  variant?: 'primary' | 'ghost';
  disabled?: boolean;
};

export function Button({ label, onPress, variant = 'primary', disabled }: ButtonProps) {
  const isPrimary = variant === 'primary';
  const t = useTranslate();
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityLabel={t(label)}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        isPrimary ? { backgroundColor: colors.primaryButton } : { backgroundColor: colors.cardSurface, borderColor: colors.cardBorder, borderWidth: Spacing.hairline },
        disabled && styles.disabled,
      ]}>
      <AppText style={[styles.label, isPrimary ? { color: colors.primaryButtonText } : { color: colors.tealText }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: Spacing.buttonHeight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.large,
    borderRadius: Spacing.radiusPill,
  },
  label: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.button,
  },
  disabled: {
    opacity: 0.55,
  },
});

