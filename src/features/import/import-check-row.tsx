import { Check, Pencil } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon, useTranslate } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

type ImportCheckRowProps = {
  label: string;
  checked: boolean;
  unclear: boolean;
  onToggle: () => void;
  onEdit: () => void;
};

export function ImportCheckRow({ label, checked, unclear, onToggle, onEdit }: ImportCheckRowProps) {
  const t = useTranslate();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityLabel={`${label}, ${checked ? 'checked' : 'unchecked'}${unclear ? ', unclear, please check' : ''}`}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        onPress={onToggle}
        style={styles.mainPressable}>
        <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
          {checked ? <Icon icon={Check} color={Colors.cardSurface} size={16} /> : null}
        </View>
        <View style={styles.copy}>
          <AppText style={styles.label}>{label}</AppText>
          {unclear ? (
            <View style={styles.unclearBadge}>
              <AppText style={styles.unclearText}>Unclear, please check</AppText>
            </View>
          ) : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={t('Edit')}
        accessibilityRole="button"
        onPress={onEdit}
        style={styles.editButton}>
        <Icon icon={Pencil} color={Colors.primary} size={18} />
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
    borderColor: Colors.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.cardSurface,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  copy: {
    flex: 1,
    gap: Spacing.extraSmall,
    alignItems: 'flex-start',
  },
  label: {
    color: Colors.ink,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  editButton: {
    width: Spacing.touchTarget - Spacing.extraSmall,
    height: Spacing.touchTarget - Spacing.extraSmall,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusInput,
    backgroundColor: Colors.mint,
  },
  unclearBadge: {
    backgroundColor: Colors.warningSurface,
    paddingHorizontal: Spacing.small,
    paddingVertical: Spacing.extraSmall,
    borderRadius: Spacing.radiusPill,
  },
  unclearText: {
    color: Colors.warningText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
});
