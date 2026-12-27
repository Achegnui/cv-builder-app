import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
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
import { useLanguageStore } from '@/store/language';
import { getCvExportSettings, useCvBuilderStore } from '@/store/cv-builder';
import { useCv, useProfile } from '@/data/hooks';
import { Colors, Fonts, Spacing, fontLibrary } from '@/theme';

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

export default function ExportScreen() {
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

  const downloadPdf = async () => {
    if (!hasPhone) {
      return;
    }

    if (!settings.exportsUnlocked) {
      router.push('/(account)/33-pricing');
      return;
    }

    setIsExporting(true);
    setExportMessage('');
    setExportError('');

    try {
      const html = createCvPdfHtml(profile, settings, language);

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
        setExportMessage('Print dialog opened. Choose Save as PDF to create a file.');
        return;
      }

      const result = await Print.printToFileAsync({ html, base64: true });
      if (!(await Sharing.isAvailableAsync())) {
        setExportError('File sharing is not available on this device.');
        return;
      }

      const fileName = getPdfFileName(cv?.name);
      const target = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(target, result.base64 ?? '', {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(target, {
        dialogTitle: t('Share your CV'),
        mimeType: 'application/pdf',
        UTI: '.pdf',
      });
      setExportMessage('PDF ready to share.');
    } catch (error) {
      console.error('PDF export failed:', error);
      setExportError('Could not create or share the PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };



  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Export" />
      {showAtsWarning ? (
        <Card style={styles.warning}>
          <AppText style={styles.warningTitle}>Font is not ATS-safe</AppText>
          <AppText style={styles.warningText}>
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
        <Card style={styles.warning}>
          <AppText style={styles.warningTitle}>1 placeholder left</AppText>
          <AppText style={styles.warningText}>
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
        <AppText style={styles.cvTitle}>{cv?.name ?? 'Your CV'}</AppText>
        <AppText style={styles.cvDetails} translate={false}>
          {`${t(cv?.regionId ?? settings.country)} ${t('format')}, ${t(settings.template)}, ${t(settings.paperSize)}`}
        </AppText>
      </Card>
      <ExportPreview
        profile={profile}
        settings={settings}
        showWatermark={!settings.exportsUnlocked}
      />
      <Button
        disabled={!hasPhone || isExporting || showAtsWarning}
        label={isExporting ? 'Creating PDF…' : 'Download PDF'}
        onPress={downloadPdf}
      />
      <Button
        disabled={true}
        label="Word (coming soon)"
        onPress={() => {}}
        variant="ghost"
      />
      {settings.atsSafeExport ? (
        <AppText style={styles.freeNote}>
          ATS-safe mode uses a simple layout. No tool can guarantee a particular employer's system will read it.
        </AppText>
      ) : null}
      {fontFailed ? (
        <AppText style={styles.freeNote}>
          Font file could not be loaded. Fell back to Inter.
        </AppText>
      ) : null}
      {exportMessage ? (
        <AppText accessibilityRole="status" style={styles.freeNote}>
          {exportMessage}
        </AppText>
      ) : null}
      {exportError ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          {exportError}
        </AppText>
      ) : null}
      <AppText style={styles.freeNote}>
        {settings.exportsUnlocked ? 'Exports are unlocked.' : 'Free exports carry a watermark.'}
      </AppText>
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
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
});
