import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, ExportPreview, OnboardingScreen, ScreenHeader } from '@/components';
import { getCvExportSettings, type ExportSettings, useCvBuilderStore } from '@/store/cv-builder';
import { useCv, useProfile } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';

const templates: ExportSettings['template'][] = ['Classic', 'Modern', 'Compact', 'Academic'];

export default function TemplatesScreen() {
  const { cvId } = useLocalSearchParams<{ cvId?: string }>();
  const globalSettings = useCvBuilderStore((state) => state.exportSettings);
  const { cv, updateCv } = useCv(cvId);
  const settings = cv ? getCvExportSettings(cv, globalSettings) : globalSettings;
  const { profile } = useProfile();
  const updateExportSettings = useCvBuilderStore((state) => state.updateExportSettings);
  const setTemplate = (template: ExportSettings['template']) => {
    if (cv) {
      updateCv(cv.id, { templateId: template });
      return;
    }
    updateExportSettings({ template });
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader
        onBack={() => router.back()}
        subtitle="Pick a look. You can switch any time."
        title="Templates"
      />
      <View style={styles.grid}>
        {templates.map((template) => {
          const selected = settings.template === template;
          return (
            <Pressable
              key={template}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setTemplate(template)}
              style={styles.templateButton}>
              <Card style={[styles.templateCard, selected && styles.selectedCard]}>
                <ExportPreview compact cv={cv || undefined} profile={profile} settings={{ ...settings, template }} />
                <AppText style={styles.templateName}>{template}</AppText>
                <AppText style={styles.selectionText}>{selected ? 'Selected' : 'Tap to select'}</AppText>
              </Card>
            </Pressable>
          );
        })}
      </View>
      <Card style={styles.hint}>
        <AppText style={styles.hintText}>Every template has an ATS-safe version.</AppText>
      </Card>
      <Button
        label="Use template"
        onPress={() =>
          router.push({
            pathname: '/(export)/19-style',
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.medium,
  },
  templateButton: {
    width: '48%',
    minHeight: Spacing.touchTarget,
  },
  templateCard: {
    flex: 1,
    gap: Spacing.small,
    padding: Spacing.small,
    borderColor: Colors.cardBorder,
  },
  selectedCard: {
    borderColor: Colors.primary,
    borderWidth: Spacing.hairline * 2,
  },
  templateName: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  selectionText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  hint: {
    backgroundColor: Colors.mint,
    borderColor: Colors.mint,
  },
  hintText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
