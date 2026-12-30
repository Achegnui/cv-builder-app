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
import { getCvExportSettings, type CvStyle, type ExportSettings, useCvBuilderStore } from '@/store/cv-builder';
import { useCv, useProfile } from '@/data/hooks';
import { Fonts, Spacing, fontLibrary, useTheme } from '@/theme';

export default function StyleScreen() {
  const { colors } = useTheme();
  const accents: { key: ExportSettings['accentColor']; color: string; label: string }[] = [
    { key: 'teal', color: colors.primary, label: 'Teal' },
    { key: 'ink', color: colors.ink, label: 'Ink' },
    { key: 'orange', color: colors.alertAccent, label: 'Orange' },
    { key: 'plain', color: colors.cardBorder, label: 'Plain' },
  ];
  const { cvId } = useLocalSearchParams<{ cvId?: string }>();
  const globalSettings = useCvBuilderStore((state) => state.exportSettings);
  const { cv, updateCv } = useCv(cvId);
  const settings = cv ? getCvExportSettings(cv, globalSettings) : globalSettings;
  const { profile } = useProfile();
  const updateExportSettings = useCvBuilderStore((state) => state.updateExportSettings);
  const t = useTranslate();
  const updateSettings = (style: Partial<CvStyle>) => {
    if (cv) {
      updateCv(cv.id, { style });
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
      <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Paper size</AppText>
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
      <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Accent color</AppText>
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
                { backgroundColor: color, borderColor: colors.cardBorder },
                settings.accentColor === key && { borderColor: colors.primary, borderWidth: Spacing.hairline * 2 },
              ]}
            />
          </Pressable>
        ))}
      </View>
      <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Spacing</AppText>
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
              <AppText style={[styles.settingTitle, { color: colors.ink }]}>Font</AppText>
              <AppText style={[styles.settingDescription, { color: colors.mutedText }]} translate={false}>
                {fontSubtitle}
              </AppText>
            </View>
            <Icon color={colors.mutedText} icon={ChevronRight} />
          </View>
        </Card>
      </Pressable>
      <Card>
        <View style={styles.settingRow}>
          <View style={styles.settingCopy}>
            <AppText style={[styles.settingTitle, { color: colors.ink }]}>Black-only export</AppText>
            <AppText style={[styles.settingDescription, { color: colors.mutedText }]}>Plain print, no color</AppText>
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
            <AppText style={[styles.settingTitle, { color: colors.ink }]}>ATS-safe export</AppText>
            <AppText style={[styles.settingDescription, { color: colors.mutedText }]}>Warn if font is not ATS-safe</AppText>
          </View>
          <Chip
            label={settings.atsSafeExport ? 'On' : 'Off'}
            onPress={() => updateSettings({ atsSafeExport: !settings.atsSafeExport })}
            selected={settings.atsSafeExport}
          />
        </View>
      </Card>
      <ExportPreview cv={cv || undefined} profile={profile} settings={settings} />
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
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  settingDescription: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
