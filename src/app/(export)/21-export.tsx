import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { AppText } from '@/components/app-text';

import {
  Button,
  Card,
  ExportPreview,
  OnboardingScreen,
  ScreenHeader,
  useTranslate,
} from '@/components';
import { createCvPdfHtml, hasFontLoadFailed } from '@/features/export/pdf';
import { createCvWordBase64 } from '@/features/export/word';
import { useLanguageStore } from '@/store/language';
import { getCvExportSettings, useCvBuilderStore } from '@/store/cv-builder';
import { useCv, useProfile } from '@/data/hooks';
import { Fonts, Spacing, fontLibrary, useTheme } from '@/theme';

export function getPdfFileName(cvName?: string): string {
  const raw = cvName || 'cv';
  const sanitized = raw
    .replace(/[\\/:*?"<>|#%&{}\\$\!@\+`\|\=\?\.\(\)\[\]]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9\-_]/g, '')
    .trim();
  const fallback = sanitized || 'cv';
  return `${fallback}.pdf`;
}

export function getWordFileName(cvName?: string): string {
  return getPdfFileName(cvName).replace(/\.pdf$/i, '.docx');
}

let rememberedDirectoryUri: string | null = null;

export default function ExportScreen() {
  const { colors } = useTheme();
  const { cvId } = useLocalSearchParams<{ cvId?: string }>();
  const { cv, updateCv } = useCv(cvId);
  const { profile } = useProfile();
  const globalSettings = useCvBuilderStore((state) => state.exportSettings);
  const settings = cv ? getCvExportSettings(cv, globalSettings) : globalSettings;
  const updateExportSettings = useCvBuilderStore((state) => state.updateExportSettings);
  const language = useLanguageStore((state) => state.language);
  const hasPhone = Boolean(profile.personal.phone.trim());
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const [exportError, setExportError] = useState('');
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [wordBase64, setWordBase64] = useState<string | null>(null);
  const t = useTranslate();

  const currentFont =
    fontLibrary.find((f: (typeof fontLibrary)[number]) => f.id === settings.fontId) ||
    fontLibrary[0];
  const showAtsWarning = settings.atsSafeExport && !currentFont.isAtssafe;

  const fontFailed = hasFontLoadFailed(settings.fontId || 'inter');

  const switchFontToSafe = () => {
    const safeFont = fontLibrary.find((f: (typeof fontLibrary)[number]) => f.isAtssafe) || fontLibrary[0];
    if (cv) {
      updateCv(cv.id, { style: { fontId: safeFont.id } });
    } else {
      updateExportSettings({ fontId: safeFont.id });
    }
  };

  const generatePdf = async () => {
    if (!hasPhone) {
      return;
    }

    setIsExporting(true);
    setExportMessage('');
    setExportError('');

    try {
      const html = createCvPdfHtml(profile, settings, language, cv?.content);

      if (Platform.OS === 'web') {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
          throw new Error('Could not open the print window');
        }

        printWindow.opener = null;
        printWindow.document.title = getPdfFileName(cv?.name).replace(/\.pdf$/i, '');
        printWindow.document.open();
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        setExportMessage(t('Print dialog opened. Choose Save as PDF to create a file.'));
        return;
      }

      const result = await Print.printToFileAsync({ html, base64: true });
      if (result.base64) {
        setPdfBase64(result.base64);
        setExportMessage(t('PDF generated. Choose Save to phone or Share.'));
      }
    } catch (error) {
      console.error('PDF export failed:', error);
      setExportError(t('Could not create or share the PDF. Please try again.'));
    } finally {
      setIsExporting(false);
    }
  };

  const saveToPhone = async () => {
    if (!pdfBase64) return;
    setExportError('');
    try {
      if (Platform.OS === 'android' && FileSystem.StorageAccessFramework) {
        let dirUri = rememberedDirectoryUri;
        if (!dirUri) {
          const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
          if (!permissions.granted) {
            setExportError(t('Folder access permission cancelled or denied.'));
            return;
          }
          dirUri = permissions.directoryUri;
          rememberedDirectoryUri = dirUri;
        }
        const fileName = getPdfFileName(cv?.name);
        try {
          const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(dirUri, fileName, 'application/pdf');
          await FileSystem.StorageAccessFramework.writeAsStringAsync(fileUri, pdfBase64, {
            encoding: FileSystem.EncodingType.Base64,
          });
          setExportMessage(t('PDF saved to phone.'));
        } catch {
          const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
          if (!permissions.granted) {
            setExportError(t('Folder access permission lost or denied.'));
            return;
          }
          rememberedDirectoryUri = permissions.directoryUri;
          const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(permissions.directoryUri, fileName, 'application/pdf');
          await FileSystem.StorageAccessFramework.writeAsStringAsync(fileUri, pdfBase64, {
            encoding: FileSystem.EncodingType.Base64,
          });
          setExportMessage(t('PDF saved to phone.'));
        }
      } else if (Platform.OS === 'web') {
        const blob = new Blob([Uint8Array.from(atob(pdfBase64), c => c.charCodeAt(0))], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = getPdfFileName(cv?.name);
        a.click();
        URL.revokeObjectURL(url);
        setExportMessage(t('PDF saved to phone.'));
      } else {
        const fileName = getPdfFileName(cv?.name);
        const target = `${FileSystem.documentDirectory}${fileName}`;
        await FileSystem.writeAsStringAsync(target, pdfBase64, { encoding: FileSystem.EncodingType.Base64 });
        setExportMessage(t('PDF saved to phone.'));
      }
    } catch (err) {
      console.error('Save to phone failed:', err);
      setExportError(t('Could not save PDF to phone. Please try again.'));
    }
  };

  const sharePdf = async () => {
    if (!pdfBase64) return;
    setExportError('');
    try {
      if (!(await Sharing.isAvailableAsync())) {
        setExportError(t('File sharing is not available on this device.'));
        return;
      }
      const fileName = getPdfFileName(cv?.name);
      const target = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(target, pdfBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(target, {
        dialogTitle: t('Share your CV'),
        mimeType: 'application/pdf',
        UTI: '.pdf',
      });
      setExportMessage(t('PDF ready to share.'));
    } catch (err) {
      console.error('Share failed:', err);
      setExportError(t('Could not share the PDF. Please try again.'));
    }
  };

  const generateWord = async () => {
    if (!hasPhone || !settings.exportsUnlocked) return;
    setIsExporting(true);
    setExportMessage('');
    setExportError('');
    try {
      const base64 = await createCvWordBase64(profile, settings, language, cv?.content);
      setWordBase64(base64);
      setExportMessage(t('Word document generated. Choose Save to phone or Share.'));
    } catch (error) {
      console.error('Word export failed:', error);
      setExportError(t('Could not create or share the Word document. Please try again.'));
    } finally {
      setIsExporting(false);
    }
  };

  const saveWordToPhone = async () => {
    if (!wordBase64) return;
    setExportError('');
    try {
      if (Platform.OS === 'android' && FileSystem.StorageAccessFramework) {
        let dirUri = rememberedDirectoryUri;
        if (!dirUri) {
          const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
          if (!permissions.granted) {
            setExportError(t('Folder access permission cancelled or denied.'));
            return;
          }
          dirUri = permissions.directoryUri;
          rememberedDirectoryUri = dirUri;
        }
        const fileName = getWordFileName(cv?.name);
        try {
          const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(dirUri, fileName, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
          await FileSystem.StorageAccessFramework.writeAsStringAsync(fileUri, wordBase64, {
            encoding: FileSystem.EncodingType.Base64,
          });
          setExportMessage(t('Word document saved to phone.'));
        } catch {
          const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
          if (!permissions.granted) {
            setExportError(t('Folder access permission lost or denied.'));
            return;
          }
          rememberedDirectoryUri = permissions.directoryUri;
          const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(permissions.directoryUri, fileName, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
          await FileSystem.StorageAccessFramework.writeAsStringAsync(fileUri, wordBase64, {
            encoding: FileSystem.EncodingType.Base64,
          });
          setExportMessage(t('Word document saved to phone.'));
        }
      } else if (Platform.OS === 'web') {
        const blob = new Blob([Uint8Array.from(atob(wordBase64), (character) => character.charCodeAt(0))], {
          type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = getWordFileName(cv?.name);
        anchor.click();
        URL.revokeObjectURL(url);
        setExportMessage(t('Word document saved to phone.'));
      } else {
        const target = `${FileSystem.documentDirectory}${getWordFileName(cv?.name)}`;
        await FileSystem.writeAsStringAsync(target, wordBase64, { encoding: FileSystem.EncodingType.Base64 });
        setExportMessage(t('Word document saved to phone.'));
      }
    } catch (error) {
      console.error('Word save failed:', error);
      setExportError(t('Could not save the Word document to phone. Please try again.'));
    }
  };

  const shareWord = async () => {
    if (!wordBase64) return;
    setExportError('');
    try {
      if (!(await Sharing.isAvailableAsync())) {
        setExportError(t('File sharing is not available on this device.'));
        return;
      }
      const fileName = getWordFileName(cv?.name);
      const target = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(target, wordBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      await Sharing.shareAsync(target, {
        dialogTitle: t('Share your CV'),
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        UTI: 'org.openxmlformats.wordprocessingml.document',
      });
      setExportMessage(t('Word document ready to share.'));
    } catch (error) {
      console.error('Word share failed:', error);
      setExportError(t('Could not share the Word document. Please try again.'));
    }
  };



  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Export" />
      {showAtsWarning ? (
        <Card style={[styles.warning, { backgroundColor: colors.alertSurface, borderColor: colors.alertSurface }]}>
          <AppText style={[styles.warningTitle, { color: colors.alertText }]}>Font is not ATS-safe</AppText>
          <AppText style={[styles.warningText, { color: colors.alertText }]}>
            Selected font is not ATS-safe, but ATS-safe export is turned on.
          </AppText>
          <Button
            label="Switch font"
            onPress={switchFontToSafe}
            variant="ghost"
          />
        </Card>
      ) : null}
      {!hasPhone ? (
        <Card style={[styles.warning, { backgroundColor: colors.alertSurface, borderColor: colors.alertSurface }]}>
          <AppText style={[styles.warningTitle, { color: colors.alertText }]}>1 placeholder left</AppText>
          <AppText style={[styles.warningText, { color: colors.alertText }]}>
            Add your phone number in Personal info before exporting.
          </AppText>
          <Button
            label="Add phone number"
            onPress={() => router.push('/(profile)/10-personal')}
            variant="ghost"
          />
        </Card>
      ) : null}
      <Card>
        <AppText style={[styles.cvTitle, { color: colors.ink }]}>{cv?.name ?? 'Your CV'}</AppText>
        <AppText style={[styles.cvDetails, { color: colors.mutedText }]} translate={false}>
          {`${t(cv?.regionId ?? settings.country)} ${t('format')}, ${t(settings.template)}, ${t(settings.paperSize)}`}
        </AppText>
      </Card>
      <ExportPreview
        cv={cv || undefined}
        profile={profile}
        settings={settings}
        showWatermark={!settings.exportsUnlocked}
      />
      {!pdfBase64 ? (
        <Button
          disabled={!hasPhone || isExporting || showAtsWarning}
          label={isExporting ? t('Creating PDF…') : t('Download PDF')}
          onPress={() => void generatePdf()}
        />
      ) : (
        <View style={styles.actionRowContainer}>
          <Button
            label={t('Save to phone')}
            onPress={() => void saveToPhone()}
          />
          <Button
            label={t('Share')}
            onPress={() => void sharePdf()}
            variant="ghost"
          />
        </View>
      )}
      {settings.exportsUnlocked ? (
        !wordBase64 ? (
          <Button
            disabled={!hasPhone || isExporting}
            label={isExporting ? t('Creating Word document…') : t('Download Word')}
            onPress={() => void generateWord()}
            variant="ghost"
          />
        ) : (
          <View style={styles.actionRowContainer}>
            <Button
              label={t('Save to phone')}
              onPress={() => void saveWordToPhone()}
            />
            <Button
              label={t('Share')}
              onPress={() => void shareWord()}
              variant="ghost"
            />
          </View>
        )
      ) : (
        <Button
          label={t('Upgrade')}
          onPress={() => router.push('/(account)/33-pricing')}
          variant="ghost"
        />
      )}
      <Button
        label={t('Go to My CVs')}
        onPress={() => (router as any).dismissTo('/(tabs)/cvs')}
        variant="ghost"
      />
      {settings.atsSafeExport ? (
        <AppText style={[styles.freeNote, { color: colors.mutedText }]}>
          ATS-safe mode uses a simple layout. No tool can guarantee a particular employer&apos;s system will read it.
        </AppText>
      ) : null}
      {fontFailed ? (
        <AppText style={[styles.freeNote, { color: colors.mutedText }]}>
          Font file could not be loaded. Fell back to Inter.
        </AppText>
      ) : null}
      {exportMessage ? (
        <AppText accessibilityLiveRegion="polite" style={[styles.freeNote, { color: colors.mutedText }]}>
          {exportMessage}
        </AppText>
      ) : null}
      {exportError ? (
        <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
          {exportError}
        </AppText>
      ) : null}
      <AppText style={[styles.freeNote, { color: colors.mutedText }]}>
        {settings.exportsUnlocked ? 'Exports are unlocked.' : 'Free PDFs include a small “Made with CV Builder” footer.'}
      </AppText>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  actionRowContainer: {
    gap: Spacing.small,
  },
  warning: {},
  warningTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
  warningText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  cvTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  cvDetails: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  freeNote: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
});
