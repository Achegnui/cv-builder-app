import { router, useLocalSearchParams } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import {
  Button,
  Card,
  Chip,
  ExportPreview,
  Icon,
  OnboardingScreen,
  ScreenHeader,
  useTranslate,
} from '@/components';
import { getCvExportSettings, type CvStyle, type ExportSettings } from '@/store/cv-builder';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing, fontLibrary } from '@/theme';

const accents: { key: ExportSettings['accentColor']; color: string; label: string }[] = [
  { key: 'teal', color: Colors.primary, label: 'Teal' },
  { key: 'ink', color: Colors.ink, label: 'Ink' },
  { key: 'orange', color: Colors.alertAccent, label: 'Orange' },
  { key: 'plain', color: Colors.cardBorder, label: 'Plain' },
];

export default function StyleScreen() {
  const { cvId } = useLocalSearchParams<{ cvId?: string }>();
  const globalSettings = useCvBuilderStore((state) => state.exportSettings);
  const cv = useCvBuilderStore((state) => state.cvs.find((item) => item.id === cvId));
  const settings = cv ? getCvExportSettings(cv, globalSettings) : globalSettings;
  const profile = useCvBuilderStore((state) => state.profile);
  const updateExportSettings = useCvBuilderStore((state) => state.updateExportSettings);
  const updateCvStyle = useCvBuilderStore((state) => state.updateCvStyle);
  const t = useTranslate();
  const updateSettings = (style: Partial<CvStyle>) => {
    if (cv) {
      updateCvStyle(cv.id, style);
      return;
    }
    updateExportSettings(style);
  };

  const currentFont =
    fontLibrary.find((f: (typeof fontLibrary)[number]) => f.id === settings.fontId) ||
    fontLibrary[0];
  const fontSubtitle = `${currentFont.displayName}, ${currentFont.tag}`;

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Style" />
      <AppText style={styles.sectionTitle}>Paper size</AppText>
      <View style={styles.row}>
        {(['A4', 'Letter'] as const).map((paperSize) => (
          <Chip
            key={paperSize}
            label={paperSize}
            onPress={() => updateSettings({ paperSize })}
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
            onPress={() => updateSettings({ accentColor: key })}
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
            onPress={() => updateSettings({ spacing })}
            selected={settings.spacing === spacing}
          />
        ))}
      </View>
      <Pressable
        accessibilityLabel="Font selection"
        accessibilityRole="button"
        onPress={() =>
          router.push({
            pathname: '/(export)/46-fonts' as any,
            params: cv ? { cvId: cv.id } : {},
          })
        }>
        <Card>
          <View style={styles.settingRow}>
            <View style={styles.settingCopy}>
              <AppText style={styles.settingTitle}>Font</AppText>
              <AppText style={styles.settingDescription} translate={false}>
                {fontSubtitle}
              </AppText>
            </View>
            <Icon color={Colors.mutedText} icon={ChevronRight} />
          </View>
        </Card>
      </Pressable>
      <Card>
        <View style={styles.settingRow}>
          <View style={styles.settingCopy}>
            <AppText style={styles.settingTitle}>Black-only export</AppText>
            <AppText style={styles.settingDescription}>Plain print, no color</AppText>
          </View>
          <Chip
            label={settings.blackOnly ? 'On' : 'Off'}
            onPress={() => updateSettings({ blackOnly: !settings.blackOnly })}
            selected={settings.blackOnly}
          />
        </View>
      </Card>
      <Card>
        <View style={styles.settingRow}>
          <View style={styles.settingCopy}>
            <AppText style={styles.settingTitle}>ATS-safe export</AppText>
            <AppText style={styles.settingDescription}>Warn if font is not ATS-safe</AppText>
          </View>
          <Chip
            label={settings.atsSafeExport ? 'On' : 'Off'}
            onPress={() => updateSettings({ atsSafeExport: !settings.atsSafeExport })}
            selected={settings.atsSafeExport}
          />
        </View>
      </Card>
      <ExportPreview profile={profile} settings={settings} />
      <Button
        label="See preview"
        onPress={() =>
          router.push({
            pathname: '/(export)/20-preview',
            params: cv ? { cvId: cv.id } : {},
          })
        }
      />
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
