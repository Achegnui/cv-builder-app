import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { TextField } from '@/components/text-field';
import { Fonts, Spacing, useTheme } from '@/theme';

type ProfileFormFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'url';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
};

export function ProfileFormField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  multiline = false,
  keyboardType = 'default',
  autoCapitalize,
}: ProfileFormFieldProps<T>) {
  const { colors } = useTheme();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View style={styles.field}>
          <TextField
            autoCapitalize={autoCapitalize}
            keyboardType={keyboardType}
            label={label}
            multiline={multiline}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            placeholder={placeholder}
            style={multiline ? styles.multiline : undefined}
            value={String(field.value ?? '')}
          />
          {fieldState.error ? (
            <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
              {fieldState.error.message}
            </AppText>
          ) : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.extraSmall,
  },
  multiline: {
    minHeight: Spacing.extraLarge * 4,
    paddingVertical: Spacing.medium,
    textAlignVertical: 'top',
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
});
