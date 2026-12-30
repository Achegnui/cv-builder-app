import React, { useRef } from 'react';
import { StyleSheet, TextInput, View, Pressable } from 'react-native';
import { AppText } from './app-text';
import { Fonts, Spacing, useTheme } from '@/theme';

type OtpInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  onComplete?: (code: string) => void;
  error?: boolean;
  disabled?: boolean;
  label?: string;
  accessibilityLabel?: string;
};

export function OtpInput({
  value,
  onChangeText,
  onComplete,
  error = false,
  disabled = false,
  label = 'VERIFICATION CODE',
  accessibilityLabel = 'Verification code, 6 digits',
}: OtpInputProps) {
  const inputRef = useRef<any>(null);
  const { colors, isDark } = useTheme();

  const handleTextChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 6);
    onChangeText(cleaned);
    if (cleaned.length === 6 && onComplete) {
      onComplete(cleaned);
    }
  };

  return (
    <View style={styles.container}>
      {label ? <AppText style={[styles.label, { color: colors.mutedText }]}>{label}</AppText> : null}
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="none"
        style={styles.boxesContainer}
        onPress={() => {
          if (!disabled) {
            inputRef.current?.focus();
          }
        }}
      >
        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          value={value}
          onChangeText={handleTextChange}
          keyboardType="number-pad"
          maxLength={6}
          editable={!disabled}
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          accessibilityLabel={accessibilityLabel}
        />
        {Array.from({ length: 6 }).map((_, index) => {
          const digit = value[index] || '';
          const isActive = value.length === index && !disabled;
          return (
            <View
              key={index}
              style={[
                styles.box,
                { borderColor: colors.cardBorder, backgroundColor: colors.cardSurface },
                error && { borderColor: colors.alertText, backgroundColor: isDark ? colors.alertSurface : '#FDE8E8' },
                isActive && { borderColor: colors.primaryButton },
              ]}
            >
              <AppText style={[styles.digitText, { color: colors.ink }, error && { color: colors.alertText }]}>
                {digit}
              </AppText>
            </View>
          );
        })}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: Spacing.small,
  },
  label: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
    letterSpacing: 0.5,
  },
  boxesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    position: 'relative',
    minHeight: Spacing.touchTarget,
  },
  hiddenInput: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0,
    zIndex: 10,
  },
  box: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 48,
    minHeight: Spacing.touchTarget,
    borderWidth: 1,
    borderRadius: Spacing.radiusInput,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  digitText: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
    textAlign: 'center',
  },
});


