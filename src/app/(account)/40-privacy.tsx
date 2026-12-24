import { useState } from 'react';
import * as Sharing from 'expo-sharing';
import { router } from 'expo-router';
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Button, Card, OnboardingScreen, ScreenHeader, TextField } from '@/components';
import { privacySections } from '@/content/privacy';
import { useSession, useAuthActions, useCvs, useProfile } from '@/data/hooks';
import { useLanguageStore } from '@/store/language';
import { Colors, Fonts, Spacing } from '@/theme';

export default function PrivacyScreen() {
  const t = useTranslate();
  const language = useLanguageStore((state) => state.language);
  const requiredWord = language === 'Français' ? 'SUPPRIMER' : 'DELETE';
  const { user } = useSession();
  const { deleteAccount: clearAccountData } = useAuthActions();
  const { profile } = useProfile();
  const { cvs } = useCvs();
  const [exportError, setExportError] = useState('');
  const [exportBusy, setExportBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState('');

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
        const FileSystem = await import('expo-file-system/legacy');
        const uri = `${FileSystem.cacheDirectory}cv-builder-my-data-${Date.now()}.json`;
        await FileSystem.writeAsStringAsync(uri, data);
        await Sharing.shareAsync(uri, {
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
    if (confirmText.trim() !== requiredWord) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await clearAccountData();
    } catch (error) {
      console.error('Could not delete account:', error);
      setDeleteError('Could not delete your account. Try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader
        onBack={() => router.back()}
        rightAccessory={<AppText style={styles.draftTag}>Draft</AppText>}
        title={t('Privacy')}
      />
      <AppText style={styles.intro}>{t('Plain-language summary. Have it reviewed before launch.')}</AppText>
      {privacySections.map((section) => (
        <Card key={section.title}>
          <AppText accessibilityRole="header" style={styles.sectionTitle}>
            {t(section.title)}
          </AppText>
          <AppText style={styles.body}>{t(section.body)}</AppText>
        </Card>
      ))}
      <View style={styles.actions}>
        <Button
          disabled={exportBusy}
          label={exportBusy ? t('Preparing…') : t('Download my data')}
          onPress={downloadData}
          variant="ghost"
        />
        {exportError ? (
          <AppText accessibilityRole="alert" style={styles.error}>
            {exportError}
          </AppText>
        ) : null}
        <Card style={styles.dangerCard}>
          <AppText style={styles.dangerTitle}>{t('Delete my account')}</AppText>
          <Pressable
            accessibilityLabel="Delete my account"
            accessibilityRole="button"
            onPress={() => {
              setDeleteError('');
              setConfirmText('');
              setDeleteOpen(true);
            }}
            style={styles.deleteButton}>
            <AppText style={styles.deleteLabel}>{t('Delete my account')}</AppText>
          </Pressable>
        </Card>
      </View>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => {
          if (!deleting) setDeleteOpen(false);
        }}
        transparent
        visible={deleteOpen}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.confirmation}>
            <AppText accessibilityRole="header" style={styles.sectionTitle}>
              {t('Delete my account')}
            </AppText>
            <AppText style={styles.body}>
              {t('This permanently deletes the login, profile, CVs, vault facts, saved jobs and photo and cannot be undone.')}
            </AppText>
            <TextField
              autoCapitalize="characters"
              label={language === 'Français' ? 'Saisissez SUPPRIMER pour confirmer' : 'Type DELETE to confirm'}
              onChangeText={setConfirmText}
              placeholder={requiredWord}
              value={confirmText}
            />
            {deleteError ? (
              <>
                <AppText accessibilityRole="alert" style={styles.error}>
                  {t(deleteError)}
                </AppText>
                <Button
                  disabled={deleting}
                  label={t('Retry')}
                  onPress={deleteData}
                />
              </>
            ) : null}
            {deleting ? (
              <View style={styles.spinnerContainer}>
                <ActivityIndicator color={Colors.primary} size="small" />
              </View>
            ) : null}
            <Button
              disabled={deleting}
              label={t('Cancel')}
              onPress={() => setDeleteOpen(false)}
              variant="ghost"
            />
            <Button
              disabled={deleting || confirmText.trim() !== requiredWord}
              label={deleting ? t('Deleting…') : t('Delete my account')}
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
  spinnerContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.small,
  },
});
