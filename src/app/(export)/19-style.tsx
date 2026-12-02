import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import {
  Button,
  Card,
  Chip,
  ExportPreview,
  OnboardingScreen,
  ScreenHeader,
  useTranslate,
} from '@/components';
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
  const t = useTranslate();

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Style" />
      <AppText style={styles.sectionTitle}>Paper size</AppText>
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
      <AppText style={styles.sectionTitle}>Accent color</AppText>
      <View style={styles.row}>
        {accents.map(({ key, color, label }) => (
          <Pressable
            key={key}
            accessibilityLabel={t(`${label} accent`)}
            accessibilityHint={t('Select this accent color for the CV preview.')}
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
      <AppText style={styles.sectionTitle}>Spacing</AppText>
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
            <AppText style={styles.settingTitle}>Black-only export</AppText>
            <AppText style={styles.settingDescription}>Plain print, no color</AppText>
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
