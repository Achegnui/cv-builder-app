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
import { Colors, Fonts, Spacing } from '@/theme';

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

  return (
    <View style={styles.field}>
      <AppText style={styles.label}>{label}</AppText>
      <View style={[styles.inputContainer, errorMessage ? styles.inputError : undefined]}>
        <TextInput
          {...inputProps}
          accessibilityLabel={t(label)}
          onBlur={onBlur}
          onChangeText={onChangeText}
          placeholder={inputProps.placeholder ? t(inputProps.placeholder) : undefined}
          placeholderTextColor={Colors.mutedText}
          secureTextEntry={password && !passwordVisible}
          style={styles.input}
          value={value}
        />
        {password ? (
          <Pressable
            accessibilityLabel={t(passwordVisible ? 'Hide password' : 'Show password')}
            accessibilityRole="button"
            onPress={() => setPasswordVisible((visible) => !visible)}
            style={styles.visibilityButton}>
            {passwordVisible ? (
              <EyeOff color={Colors.mutedText} size={Spacing.iconSize} />
            ) : (
              <Eye color={Colors.mutedText} size={Spacing.iconSize} />
            )}
          </Pressable>
        ) : null}
      </View>
      {errorMessage ? (
        <AppText accessibilityRole="alert" style={styles.error}>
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
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
  },
  inputContainer: {
    minHeight: Spacing.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: Spacing.hairline,
    borderColor: Colors.inputBorder,
    borderRadius: Spacing.radiusInput,
    backgroundColor: Colors.cardSurface,
  },
  inputError: {
    borderColor: Colors.alertAccent,
  },
  input: {
    flex: 1,
    minHeight: Spacing.inputHeight,
    paddingHorizontal: Spacing.sectionGap,
    color: Colors.ink,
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
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
});
