import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Chip, ExportPreview, OnboardingScreen, ScreenHeader } from '@/components';
import { getCvExportSettings, type ExportSettings } from '@/store/cv-builder';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const countries: ExportSettings['country'][] = ['US', 'UK', 'German'];

const countryNotes: Record<ExportSettings['country'], string> = {
  US: 'US CVs usually leave out a photo and date of birth. Both are hidden here.',
  UK: 'UK CVs generally leave out a photo and date of birth. Both are hidden here.',
  German:
    'Photo and date of birth are shown in this preview. Include personal details only when appropriate for the role.',
};

export default function PreviewScreen() {
  const { cvId } = useLocalSearchParams<{ cvId?: string }>();
  const globalSettings = useCvBuilderStore((state) => state.exportSettings);
  const cv = useCvBuilderStore((state) => state.cvs.find((item) => item.id === cvId));
  const settings = cv ? getCvExportSettings(cv, globalSettings) : globalSettings;
  const profile = useCvBuilderStore((state) => state.profile);
  const updateExportSettings = useCvBuilderStore((state) => state.updateExportSettings);
  const updateCvStyle = useCvBuilderStore((state) => state.updateCvStyle);
  const updateCountry = (country: ExportSettings['country']) => {
    if (cv) {
      updateCvStyle(cv.id, { country });
      return;
    }
    updateExportSettings({ country });
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Preview" />
      <View style={styles.countrySwitch}>
        {countries.map((country) => (
          <Chip
            key={country}
            label={country}
            onPress={() => updateCountry(country)}
            selected={settings.country === country}
          />
        ))}
      </View>
      <ExportPreview profile={profile} settings={settings} />
      <Card style={styles.warning}>
        <AppText style={styles.warningText}>{countryNotes[settings.country]}</AppText>
      </Card>
      <Button
        label="Continue to export"
        onPress={() =>
          router.push({
            pathname: '/(export)/21-export',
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
  countrySwitch: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.small,
  },
  warning: {
    backgroundColor: Colors.warningSurface,
    borderColor: Colors.warningSurface,
  },
  warningText: {
    color: Colors.warningText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
