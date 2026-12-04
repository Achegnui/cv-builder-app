import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Icon } from '@/components';
import { Colors, Fonts, Spacing } from '@/theme';

type ImportCheckRowProps = {
  label: string;
  checked: boolean;
  unclear: boolean;
  onToggle: () => void;
};

export function ImportCheckRow({ label, checked, unclear, onToggle }: ImportCheckRowProps) {
  return (
    <Pressable
      accessibilityLabel={`${label}, ${checked ? 'checked' : 'unchecked'}${unclear ? ', unclear, please check' : ''}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.row}>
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
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.medium,
    minHeight: Spacing.touchTarget,
    paddingVertical: Spacing.extraSmall,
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
