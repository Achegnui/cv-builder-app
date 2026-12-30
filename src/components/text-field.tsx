import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Fonts, Spacing, useTheme } from '@/theme';

type TextFieldProps = Omit<TextInputProps, 'onChangeText' | 'value'> & {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
};

export function TextField({ label, style, ...inputProps }: TextFieldProps) {
  const t = useTranslate();
  const { colors } = useTheme();
  const placeholder = inputProps.placeholder ? t(inputProps.placeholder) : undefined;
  const accessibilityLabel = inputProps.accessibilityLabel
    ? t(inputProps.accessibilityLabel)
    : t(label);
  const accessibilityHint = inputProps.accessibilityHint
    ? t(inputProps.accessibilityHint)
    : undefined;

  return (
    <View style={styles.container}>
      <AppText style={[styles.label, { color: colors.ink }]}>{label}</AppText>
      <TextInput
        {...inputProps}
        accessibilityHint={accessibilityHint}
        accessibilityLabel={accessibilityLabel}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedText}
        style={[styles.input, { borderColor: colors.inputBorder, backgroundColor: colors.cardSurface, color: colors.ink }, style]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.extraSmall,
  },
  label: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
  },
  input: {
    minHeight: Spacing.inputHeight,
    paddingHorizontal: Spacing.sectionGap,
    borderWidth: Spacing.hairline,
    borderRadius: Spacing.radiusInput,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
});

