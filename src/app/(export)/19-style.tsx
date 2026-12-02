import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Chip, ExportPreview, OnboardingScreen, ScreenHeader } from '@/components';
import type { ExportSettings } from '@/store/cv-builder';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const accents: { key: ExportSettings['accentColor']; color: string; label: string }[] = [
  { key: 'teal', color: Colors.primary, label: 'Teal' },
  { key: 'ink', color: Colors.ink, label: 'Ink' },
  { key: 'orange', color: Colors.alertAccent, label: 'Orange' },
  { key: 'plain', color: Colors.cardBorder, label: 'Plain' },
];

export default function StyleScreen() {
  const settings = useCvBuilderStore((state) => state.exportSettings);
  const profile = useCvBuilderStore((state) => state.profile);
  const updateExportSettings = useCvBuilderStore((state) => state.updateExportSettings);

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Style" />
      <Text style={styles.sectionTitle}>Paper size</Text>
      <View style={styles.row}>
        {(['A4', 'Letter'] as const).map((paperSize) => (
          <Chip
            key={paperSize}
            label={paperSize}
            onPress={() => updateExportSettings({ paperSize })}
            selected={settings.paperSize === paperSize}
          />
        ))}
      </View>
      <Text style={styles.sectionTitle}>Accent color</Text>
      <View style={styles.row}>
        {accents.map(({ key, color, label }) => (
          <Pressable
            key={key}
            accessibilityLabel={`${label} accent`}
            accessibilityRole="button"
            accessibilityState={{ selected: settings.accentColor === key }}
            onPress={() => updateExportSettings({ accentColor: key })}
            style={styles.colorTarget}>
            <View
              style={[
                styles.colorDot,
                { backgroundColor: color },
                settings.accentColor === key && styles.selectedDot,
              ]}
            />
          </Pressable>
        ))}
      </View>
      <Text style={styles.sectionTitle}>Spacing</Text>
      <View style={styles.row}>
        {(['Compact', 'Comfortable'] as const).map((spacing) => (
          <Chip
            key={spacing}
            label={spacing}
            onPress={() => updateExportSettings({ spacing })}
            selected={settings.spacing === spacing}
          />
        ))}
      </View>
      <Card>
        <View style={styles.settingRow}>
          <View style={styles.settingCopy}>
            <Text style={styles.settingTitle}>Black-only export</Text>
            <Text style={styles.settingDescription}>Plain print, no color</Text>
          </View>
          <Chip
            label={settings.blackOnly ? 'On' : 'Off'}
            onPress={() => updateExportSettings({ blackOnly: !settings.blackOnly })}
            selected={settings.blackOnly}
          />
        </View>
      </Card>
      <ExportPreview profile={profile} settings={settings} />
      <Button label="See preview" onPress={() => router.push('/(export)/20-preview')} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  sectionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.medium,
  },
  colorTarget: {
    width: Spacing.touchTarget,
    height: Spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
  },
  colorDot: {
    width: Spacing.large,
    height: Spacing.large,
    borderRadius: Spacing.radiusPill,
    borderWidth: Spacing.hairline,
    borderColor: Colors.cardBorder,
  },
  selectedDot: {
    borderColor: Colors.primary,
    borderWidth: Spacing.hairline * 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
  },
  settingCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  settingTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  settingDescription: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
