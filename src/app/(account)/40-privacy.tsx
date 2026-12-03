import { useState } from 'react';
import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { clearAccountData } from '@/features/account/data';
import { privacySections } from '@/content/privacy';
import { useAuthStore } from '@/store/auth';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function PrivacyScreen() {
  const user = useAuthStore((state) => state.user);
  const profile = useCvBuilderStore((state) => state.profile);
  const cvs = useCvBuilderStore((state) => state.cvs);
  const [exportError, setExportError] = useState('');
  const [exportBusy, setExportBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const downloadData = async () => {
    setExportBusy(true);
    setExportError('');
    try {
      const data = JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          account: user ? { name: user.name, email: user.email } : null,
          profile,
          cvs,
        },
        null,
        2,
      );

      if (Platform.OS === 'web') {
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'cv-builder-my-data.json';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        if (!(await Sharing.isAvailableAsync())) {
          throw new Error('Sharing is not available on this device.');
        }
        const { File, Paths } = await import('expo-file-system');
        const file = new File(Paths.cache, `cv-builder-my-data-${Date.now()}.json`);
        file.create();
        await file.write(data);
        await Sharing.shareAsync(file.uri, {
          dialogTitle: 'Download my data',
          mimeType: 'application/json',
        });
      }
    } catch (error) {
      console.error('Could not export account data:', error);
      setExportError('Could not prepare your data export. Please try again.');
    } finally {
      setExportBusy(false);
    }
  };

  const deleteData = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await clearAccountData();
      setDeleteOpen(false);
      router.replace('/(welcome)/02-welcome');
    } catch (error) {
      console.error('Could not delete account data:', error);
      setDeleteError('Could not clear your data. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader
        onBack={() => router.back()}
        rightAccessory={<AppText style={styles.draftTag}>Draft</AppText>}
        title="Privacy"
      />
      <AppText style={styles.intro}>Plain-language summary. Have it reviewed before launch.</AppText>
      {privacySections.map((section) => (
        <Card key={section.title}>
          <AppText accessibilityRole="header" style={styles.sectionTitle}>
            {section.title}
          </AppText>
          <AppText style={styles.body}>{section.body}</AppText>
        </Card>
      ))}
      <View style={styles.actions}>
        <Button
          disabled={exportBusy}
          label={exportBusy ? 'Preparing…' : 'Download my data'}
          onPress={downloadData}
          variant="ghost"
        />
        {exportError ? (
          <AppText accessibilityRole="alert" style={styles.error}>
            {exportError}
          </AppText>
        ) : null}
        <Card style={styles.dangerCard}>
          <AppText style={styles.dangerTitle}>Delete all my data</AppText>
          <Pressable
            accessibilityLabel="Delete all my data"
            accessibilityRole="button"
            onPress={() => {
              setDeleteError('');
              setDeleteOpen(true);
            }}
            style={styles.deleteButton}>
            <AppText style={styles.deleteLabel}>Delete all my data</AppText>
          </Pressable>
        </Card>
      </View>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setDeleteOpen(false)}
        transparent
        visible={deleteOpen}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.confirmation}>
            <AppText accessibilityRole="header" style={styles.sectionTitle}>
              Delete all your data?
            </AppText>
            <AppText style={styles.body}>
              Your profile, CVs, vault facts and account details will be removed.
            </AppText>
            {deleteError ? (
              <AppText accessibilityRole="alert" style={styles.error}>
                {deleteError}
              </AppText>
            ) : null}
            <Button
              disabled={deleting}
              label="Cancel"
              onPress={() => setDeleteOpen(false)}
              variant="ghost"
            />
            <Button
              disabled={deleting}
              label={deleting ? 'Deleting…' : 'Delete all my data'}
              onPress={deleteData}
            />
          </Card>
        </View>
      </Modal>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  draftTag: {
    overflow: 'hidden',
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.extraSmall,
    borderRadius: Spacing.radiusPill,
    backgroundColor: Colors.warningSurface,
    color: Colors.warningText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
  intro: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  sectionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
  body: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    lineHeight: Fonts.size.bodySmall * 1.4,
  },
  actions: {
    gap: Spacing.sectionGap,
    marginTop: 'auto',
  },
  dangerCard: {
    backgroundColor: Colors.alertSurface,
    borderColor: Colors.alertSurface,
  },
  dangerTitle: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
  deleteButton: {
    minHeight: Spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
    backgroundColor: Colors.cardSurface,
  },
  deleteLabel: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.button,
  },
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.screenPadding,
    backgroundColor: Colors.overlay,
  },
  confirmation: {
    width: '100%',
  },
});
