import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button, Card, ExportPreview, OnboardingScreen, ScreenHeader } from '@/components';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function ExportScreen() {
  const profile = useCvBuilderStore((state) => state.profile);
  const settings = useCvBuilderStore((state) => state.exportSettings);
  const hasPhone = Boolean(profile.personal.phone.trim());
  const [downloadMessage, setDownloadMessage] = useState('');

  const download = () => {
    if (!hasPhone) {
      return;
    }

    if (!settings.exportsUnlocked) {
      router.push('/(account)/33-pricing');
      return;
    }

    setDownloadMessage('CV downloads are coming soon.');
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Export" />
      {!hasPhone ? (
        <Card style={styles.warning}>
          <Text style={styles.warningTitle}>1 placeholder left</Text>
          <Text style={styles.warningText}>
            Add your phone number in Personal info before exporting.
          </Text>
          <Button
            label="Add phone number"
            onPress={() => router.push('/(profile)/10-personal')}
            variant="ghost"
          />
        </Card>
      ) : null}
      <Card>
        <Text style={styles.cvTitle}>Remote junior dev</Text>
        <Text style={styles.cvDetails}>
          {settings.country} format, {settings.template}, {settings.paperSize}
        </Text>
      </Card>
      <ExportPreview
        profile={profile}
        settings={settings}
        showWatermark={!settings.exportsUnlocked}
      />
      <Button disabled={!hasPhone} label="Download PDF" onPress={download} />
      <Button disabled={!hasPhone} label="Download Word" onPress={download} variant="ghost" />
      {downloadMessage ? <Text style={styles.freeNote}>{downloadMessage}</Text> : null}
      <Text style={styles.freeNote}>
        {settings.exportsUnlocked ? 'Exports are unlocked.' : 'Free exports carry a watermark.'}
      </Text>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  warning: {
    backgroundColor: Colors.alertSurface,
    borderColor: Colors.alertSurface,
  },
  warningTitle: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
  warningText: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  cvTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  cvDetails: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  freeNote: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
});
