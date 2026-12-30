import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card } from '@/components';
import { Fonts, Spacing, useTheme } from '@/theme';

export type ConflictField = {
  field: 'phone' | 'location' | 'role';
  current: string;
  incoming: string;
};

type ImportConflictCardProps = {
  conflicts: ConflictField[];
  choices: Record<string, 'keep' | 'replace'>;
  onChoose: (field: ConflictField['field'], choice: 'keep' | 'replace') => void;
  onConfirm: () => void;
};

export function ImportConflictCard({
  conflicts,
  choices,
  onChoose,
  onConfirm,
}: ImportConflictCardProps) {
  const { colors } = useTheme();

  return (
    <Card style={[styles.card, { backgroundColor: colors.warningSurface, borderColor: colors.amber }]}>
      <AppText style={[styles.title, { color: colors.ink }]}>Replace existing profile info?</AppText>
      {conflicts.map((item) => (
        <View key={item.field} style={styles.item}>
          <AppText style={[styles.label, { color: colors.mutedText }]}>Current {item.field}: {item.current}</AppText>
          <AppText style={[styles.value, { color: colors.ink }]}>Imported: {item.incoming}</AppText>
          <View style={styles.row}>
            <Button
              label={choices[item.field] === 'keep' ? 'Keeping' : 'Keep'}
              onPress={() => onChoose(item.field, 'keep')}
              variant={choices[item.field] === 'keep' ? 'primary' : 'ghost'}
            />
            <Button
              label={choices[item.field] === 'replace' ? 'Replacing' : 'Replace'}
              onPress={() => onChoose(item.field, 'replace')}
              variant={choices[item.field] === 'replace' ? 'primary' : 'ghost'}
            />
          </View>
        </View>
      ))}
      <Button
        disabled={conflicts.some((item) => !choices[item.field])}
        label="Confirm and save"
        onPress={onConfirm}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.medium,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  item: {
    gap: Spacing.extraSmall,
  },
  label: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  value: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.small,
    flexWrap: 'wrap',
  },
});
