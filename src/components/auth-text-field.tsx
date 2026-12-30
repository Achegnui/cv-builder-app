import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Fonts, Spacing, useTheme } from '@/theme';

type AuthTextFieldProps = Omit<TextInputProps, 'onChangeText' | 'value'> & {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  errorMessage?: string;
  password?: boolean;
};

export function AuthTextField({
  label,
  value,
  onChangeText,
  errorMessage,
  password = false,
  onBlur,
  ...inputProps
}: AuthTextFieldProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const t = useTranslate();
  const { colors } = useTheme();

  return (
    <View style={styles.field}>
      <AppText style={[styles.label, { color: colors.ink }]}>{label}</AppText>
      <View style={[styles.inputContainer, { borderColor: errorMessage ? colors.alertAccent : colors.inputBorder, backgroundColor: colors.cardSurface }]}>
        <TextInput
          {...inputProps}
          accessibilityLabel={t(label)}
          onBlur={onBlur}
          onChangeText={onChangeText}
          placeholder={inputProps.placeholder ? t(inputProps.placeholder) : undefined}
          placeholderTextColor={colors.mutedText}
          secureTextEntry={password && !passwordVisible}
          style={[styles.input, { color: colors.ink }]}
          value={value}
        />
        {password ? (
          <Pressable
            accessibilityLabel={t(passwordVisible ? 'Hide password' : 'Show password')}
            accessibilityRole="button"
            onPress={() => setPasswordVisible((visible) => !visible)}
            style={styles.visibilityButton}>
            {passwordVisible ? (
              <EyeOff color={colors.mutedText} size={Spacing.iconSize} />
            ) : (
              <Eye color={colors.mutedText} size={Spacing.iconSize} />
            )}
          </Pressable>
        ) : null}
      </View>
      {errorMessage ? (
        <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
          {errorMessage}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.extraSmall,
  },
  label: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
  },
  inputContainer: {
    minHeight: Spacing.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: Spacing.hairline,
    borderRadius: Spacing.radiusInput,
  },
  input: {
    flex: 1,
    minHeight: Spacing.inputHeight,
    paddingHorizontal: Spacing.sectionGap,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  visibilityButton: {
    width: Spacing.touchTarget,
    minHeight: Spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
});

