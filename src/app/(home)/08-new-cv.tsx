import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Chip, OnboardingScreen } from '@/components';
import { useCvs } from '@/data/hooks';
import type { CvFormat } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const formatNotes: Record<CvFormat, string> = {
  US: 'No photo or birth date; Letter page.',
  UK: 'Keep it concise; include a photo only if asked.',
  German: 'Include a photo and personal details if relevant.',
  Europass: 'Use a standard structure with clear sections.',
  Academic: 'Lead with education, research, and publications.',
  Technical: 'Highlight tools, projects, and measurable impact.',
};

const formats: CvFormat[] = ['US', 'UK', 'German', 'Europass', 'Academic', 'Technical'];

export default function NewCvScreen() {
  const [selectedFormat, setSelectedFormat] = useState<CvFormat>('US');
  const { createCv: addCv } = useCvs();

  const createCv = () => {
    addCv(selectedFormat);
    router.navigate('/(profile)/09-hub');
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <View style={styles.heading}>
        <AppText style={styles.title}>Pick a format</AppText>
        <AppText style={styles.description}>
          Your profile adapts to each one. Conventions vary by employer.
        </AppText>
      </View>

      <View style={styles.formatGrid}>
        {formats.map((format) => (
          <View key={format} style={styles.formatOption}>
            <Chip
              label={format}
              selected={selectedFormat === format}
              onPress={() => setSelectedFormat(format)}
            />
          </View>
        ))}
      </View>

      <Card style={styles.noteCard}>
        <AppText style={styles.noteTitle}>{selectedFormat} format</AppText>
        <AppText numberOfLines={1} style={styles.noteText}>
          {formatNotes[selectedFormat]}
        </AppText>
      </Card>

      <View style={styles.continueButton}>
        <Button label="Continue" onPress={createCv} />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  heading: {
    gap: Spacing.small,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  formatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.medium,
  },
  formatOption: {
    width: '48%',
    alignItems: 'center',
  },
  noteCard: {
    backgroundColor: Colors.mint,
    borderColor: Colors.mint,
  },
  noteTitle: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  noteText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  continueButton: {
    marginTop: 'auto',
    paddingBottom: Spacing.large,
  },
});
