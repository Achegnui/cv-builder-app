import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';

import { AppText } from '@/components/app-text';
import { Button, Card, Chip, OnboardingScreen, ScreenHeader, TextField, useTranslate } from '@/components';
import { useCoverLetters, useCvs, useEntitlement, useJobs } from '@/data/hooks';
import { useLanguageStore } from '@/store/language';
import { Fonts, Spacing, useTheme } from '@/theme';

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
}

export default function CoverLetterEditorScreen() {
  const { colors } = useTheme();
  const t = useTranslate();
  const { id, jobId: initialJobId, cvId: initialCvId } = useLocalSearchParams<{ id?: string; jobId?: string; cvId?: string }>();
  const { isActive } = useEntitlement();
  const { jobs, activeJob } = useJobs();
  const { cvs } = useCvs();
  const globalLanguage = useLanguageStore((state) => state.language);
  const { coverLetters, draftCoverLetter, createCoverLetter, updateCoverLetter, deleteCoverLetter } = useCoverLetters();

  const existing = coverLetters.find((letter) => letter.id === id);
  const [title, setTitle] = useState(existing?.title || '');
  const [body, setBody] = useState(existing?.body || '');
  const [language, setLanguage] = useState<'en' | 'fr'>(existing?.language || (globalLanguage === 'Français' ? 'fr' : 'en'));
  const [jobId, setJobId] = useState(existing?.jobId || initialJobId || activeJob?.id || '');
  const [cvId, setCvId] = useState(existing?.cvId || initialCvId || cvs[0]?.id || '');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setBody(existing.body);
      setLanguage(existing.language);
      setJobId(existing.jobId);
      setCvId(existing.cvId);
    }
  }, [existing?.id]);

  if (!isActive) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <ScreenHeader onBack={() => router.back()} title={t('Cover letters')} />
        <Card>
          <AppText style={[styles.description, { color: colors.mutedText }]}>Cover letters are a Pro feature.</AppText>
        </Card>
        <Button label="Upgrade to Pro" onPress={() => router.push('/(account)/33-pricing')} />
      </OnboardingScreen>
    );
  }

  const generate = async () => {
    if (!jobId || !cvId) {
      setError(t('Choose a saved job and CV.'));
      return;
    }
    setGenerating(true);
    setError('');
    setMessage('');
    setPdfBase64(null);
    try {
      const draft = await draftCoverLetter({ jobId, cvId, language });
      setTitle(draft.title);
      setBody(draft.body);
      setMessage(t('Draft generated. Review it before saving.'));
    } catch (err) {
      const text = err instanceof Error ? err.message : '';
      if (text === 'limit_reached') setError(t('You have reached your daily cover letter limit.'));
      else setError(t('Could not draft cover letter. Please try again.'));
    } finally {
      setGenerating(false);
    }
  };

  const save = async () => {
    if (!jobId || !cvId || !title.trim() || !body.trim()) {
      setError(t('Add a title and body before saving.'));
      return;
    }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      if (existing) {
        await updateCoverLetter(existing.id, { title, body, language });
      } else {
        await createCoverLetter({ cvId, jobId, title, body, language });
      }
      setMessage(t('Saved.'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not save cover letter.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!existing) return;
    try {
      await deleteCoverLetter(existing.id);
      setDeleteOpen(false);
      router.replace('/(coach)/54-cover-letters' as any);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Could not delete cover letter.'));
    }
  };

  const exportPdf = async () => {
    if (!body.trim()) return;
    setError('');
    setMessage('');
    const html = `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><style>
      @page { size: A4; margin: 56px; } body { color: #12201D; font-family: Arial, sans-serif; font-size: 12px; line-height: 1.55; }
      h1 { font-size: 20px; margin: 0 0 24px; } p { white-space: pre-wrap; margin: 0; }
    </style></head><body><h1>${escapeHtml(title)}</h1><p>${escapeHtml(body)}</p></body></html>`;
    try {
      if (Platform.OS === 'web') {
        const printWindow = window.open('', '_blank');
        if (!printWindow) throw new Error('Could not open print window');
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        setMessage(t('Print dialog opened. Choose Save as PDF.'));
        return;
      }
      const result = await Print.printToFileAsync({ html, base64: true });
      setPdfBase64(result.base64 || null);
      setMessage(t('PDF generated. Choose Share.'));
    } catch {
      setError(t('Could not create the PDF.'));
    }
  };

  const sharePdf = async () => {
    if (!pdfBase64) return;
    try {
      const fileName = `${title.replace(/[^a-zA-Z0-9-_ ]/g, '').trim().replace(/\s+/g, '-') || 'cover-letter'}.pdf`;
      const target = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(target, pdfBase64, { encoding: FileSystem.EncodingType.Base64 });
      await Sharing.shareAsync(target, { dialogTitle: t('Share cover letter'), mimeType: 'application/pdf', UTI: '.pdf' });
    } catch {
      setError(t('Could not share the PDF.'));
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title={existing ? t('Edit cover letter') : t('New cover letter')} />

      <AppText style={[styles.label, { color: colors.ink }]}>{t('Saved job')}</AppText>
      <View style={styles.options}>
        {jobs.map((job) => (
          <Chip key={job.id} label={job.title} selected={jobId === job.id} onPress={() => setJobId(job.id)} />
        ))}
      </View>
      <AppText style={[styles.label, { color: colors.ink }]}>{t('CV')}</AppText>
      <View style={styles.options}>
        {cvs.map((cv) => (
          <Chip key={cv.id} label={cv.name} selected={cvId === cv.id} onPress={() => setCvId(cv.id)} />
        ))}
      </View>

      <View style={styles.options}>
        <Chip label="English" selected={language === 'en'} onPress={() => setLanguage('en')} />
        <Chip label="Français" selected={language === 'fr'} onPress={() => setLanguage('fr')} />
      </View>

      <Button disabled={generating || !jobId || !cvId} label={generating ? t('Generating…') : t('Generate draft')} onPress={() => void generate()} />

      <TextField label={t('Title')} value={title} onChangeText={(value) => { setTitle(value); setPdfBase64(null); }} maxLength={120} />
      <TextField
        label={t('Body')}
        value={body}
        onChangeText={(value) => { setBody(value); setPdfBase64(null); }}
        multiline
        maxLength={6000}
        style={styles.bodyInput}
      />
      <AppText style={[styles.count, { color: colors.mutedText }]} translate={false}>{body.length}/6000</AppText>

      {message ? <AppText accessibilityLiveRegion="polite" style={[styles.description, { color: colors.mutedText }]}>{message}</AppText> : null}
      {error ? <AppText accessibilityRole="alert" style={[styles.description, { color: colors.alertText }]}>{error}</AppText> : null}

      <Button disabled={saving} label={saving ? t('Saving…') : t('Save')} onPress={() => void save()} />
      {existing ? (
        <Button
          label={t('Delete')}
          variant="ghost"
          onPress={() => setDeleteOpen(true)}
        />
      ) : null}
      <Button disabled={!body.trim()} label={t('Export PDF')} onPress={() => void exportPdf()} variant="ghost" />
      {pdfBase64 ? <Button label={t('Share')} onPress={() => void sharePdf()} /> : null}

      <Modal transparent animationType="fade" visible={deleteOpen} onRequestClose={() => setDeleteOpen(false)}>
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={[styles.modalCard, { backgroundColor: colors.cardSurface }]}>
            <AppText style={[styles.modalTitle, { color: colors.ink }]}>{t('Delete cover letter?')}</AppText>
            <View style={styles.modalActions}>
              <Button label={t('Cancel')} onPress={() => setDeleteOpen(false)} variant="ghost" />
              <Button label={t('Delete')} onPress={() => void remove()} />
            </View>
          </Card>
        </View>
      </Modal>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.sectionGap },
  label: { fontFamily: Fonts.family.bodySemibold, fontSize: Fonts.size.label },
  description: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.small },
  bodyInput: { minHeight: Spacing.extraLarge * 5, textAlignVertical: 'top' },
  count: { fontFamily: Fonts.family.body, fontSize: Fonts.size.small, textAlign: 'right' },
  modalBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.large },
  modalCard: { width: '100%', maxWidth: 420, gap: Spacing.medium },
  modalTitle: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.small },
});
