import { Check, Pencil } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon, useTranslate } from '@/components';
import { Fonts, Spacing, useTheme } from '@/theme';

type ImportCheckRowProps = {
  label: string;
  checked: boolean;
  unclear: boolean;
  onToggle: () => void;
  onEdit: () => void;
};

export function ImportCheckRow({ label, checked, unclear, onToggle, onEdit }: ImportCheckRowProps) {
  const t = useTranslate();
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityLabel={`${label}, ${checked ? 'checked' : 'unchecked'}${unclear ? ', unclear, please check' : ''}`}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        onPress={onToggle}
        style={styles.mainPressable}>
        <View style={[styles.checkbox, { borderColor: colors.inputBorder, backgroundColor: colors.cardSurface }, checked && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
          {checked ? <Icon icon={Check} color={colors.cardSurface} size={16} /> : null}
        </View>
        <View style={styles.copy}>
          <AppText style={[styles.label, { color: colors.ink }]}>{label}</AppText>
          {unclear ? (
            <View style={[styles.unclearBadge, { backgroundColor: colors.warningSurface }]}>
              <AppText style={[styles.unclearText, { color: colors.warningText }]}>Unclear, please check</AppText>
            </View>
          ) : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={t('Edit')}
        accessibilityRole="button"
        onPress={onEdit}
        style={[styles.editButton, { backgroundColor: colors.mint }]}>
        <Icon icon={Pencil} color={colors.primary} size={18} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
    minHeight: Spacing.touchTarget,
    paddingVertical: Spacing.extraSmall,
  },
  mainPressable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.medium,
  },
  checkbox: {
    width: Spacing.large,
    height: Spacing.large,
    borderRadius: Spacing.radiusSmall,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: Spacing.extraSmall,
    alignItems: 'flex-start',
  },
  label: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  editButton: {
    width: Spacing.touchTarget - Spacing.extraSmall,
    height: Spacing.touchTarget - Spacing.extraSmall,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusInput,
  },
  unclearBadge: {
    paddingHorizontal: Spacing.small,
    paddingVertical: Spacing.extraSmall,
    borderRadius: Spacing.radiusPill,
  },
  unclearText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
});
