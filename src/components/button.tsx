import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Colors, Fonts, Spacing } from '@/theme';

type ButtonProps = {
  label: string;
  onPress: PressableProps['onPress'];
  variant?: 'primary' | 'ghost';
  disabled?: boolean;
};

export function Button({ label, onPress, variant = 'primary', disabled }: ButtonProps) {
  const isPrimary = variant === 'primary';
  const t = useTranslate();

  return (
    <Pressable
      accessibilityLabel={t(label)}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        isPrimary ? styles.primary : styles.ghost,
        disabled && styles.disabled,
      ]}>
      <AppText style={[styles.label, isPrimary ? styles.primaryLabel : styles.ghostLabel]}>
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
  primary: {
    backgroundColor: Colors.primary,
  },
  ghost: {
    backgroundColor: Colors.cardSurface,
    borderColor: Colors.cardBorder,
    borderWidth: Spacing.hairline,
  },
  label: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.button,
  },
  primaryLabel: {
    color: Colors.cardSurface,
  },
  ghostLabel: {
    color: Colors.primary,
  },
  disabled: {
    opacity: 0.55,
  },
});
