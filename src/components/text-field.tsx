import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Colors, Fonts, Spacing } from '@/theme';

type TextFieldProps = Omit<TextInputProps, 'onChangeText' | 'value'> & {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
};

export function TextField({ label, style, ...inputProps }: TextFieldProps) {
  const t = useTranslate();
  const placeholder = inputProps.placeholder ? t(inputProps.placeholder) : undefined;
  const accessibilityLabel = inputProps.accessibilityLabel
    ? t(inputProps.accessibilityLabel)
    : t(label);
  const accessibilityHint = inputProps.accessibilityHint
    ? t(inputProps.accessibilityHint)
    : undefined;

  return (
    <View style={styles.container}>
      <AppText style={styles.label}>{label}</AppText>
      <TextInput
        {...inputProps}
        accessibilityHint={accessibilityHint}
        accessibilityLabel={accessibilityLabel}
        placeholder={placeholder}
        placeholderTextColor={Colors.mutedText}
        style={[styles.input, style]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.extraSmall,
  },
  label: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
  },
  input: {
    minHeight: Spacing.inputHeight,
    paddingHorizontal: Spacing.sectionGap,
    borderWidth: Spacing.hairline,
    borderColor: Colors.inputBorder,
    borderRadius: Spacing.radiusInput,
    backgroundColor: Colors.cardSurface,
    color: Colors.ink,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
});
