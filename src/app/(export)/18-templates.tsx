import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, ExportPreview, OnboardingScreen, ScreenHeader } from '@/components';
import { getCvExportSettings, type ExportSettings } from '@/store/cv-builder';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const templates: ExportSettings['template'][] = ['Classic', 'Modern', 'Compact', 'Academic'];

export default function TemplatesScreen() {
  const { cvId } = useLocalSearchParams<{ cvId?: string }>();
  const globalSettings = useCvBuilderStore((state) => state.exportSettings);
  const cv = useCvBuilderStore((state) => state.cvs.find((item) => item.id === cvId));
  const settings = cv ? getCvExportSettings(cv, globalSettings) : globalSettings;
  const profile = useCvBuilderStore((state) => state.profile);
  const updateExportSettings = useCvBuilderStore((state) => state.updateExportSettings);
  const updateCvTemplate = useCvBuilderStore((state) => state.updateCvTemplate);
  const setTemplate = (template: ExportSettings['template']) => {
    if (cv) {
      updateCvTemplate(cv.id, template);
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
                <ExportPreview compact profile={profile} settings={{ ...settings, template }} />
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
