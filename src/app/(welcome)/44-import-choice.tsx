import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { AlertCircle, ChevronLeft, FileUp } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Icon, LimitNotice, LoadingState, OnboardingScreen, useTranslate } from '@/components';
import { MAX_FILE_SIZE } from '@/features/import/extract';
import { localImportRepo } from '@/data/repositories/importRepo';
import { useImport } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.docx'];
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

function isAllowedDocument(name?: string, mimeType?: string): boolean {
  if (mimeType && ALLOWED_MIME_TYPES.includes(mimeType.toLowerCase())) return true;
  if (name) {
    const lower = name.toLowerCase();
    return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
  }
  return false;
}

export default function ImportChoiceScreen() {
  const t = useTranslate();
  const { colors } = useTheme();
  const { setExtractedCv } = useImport();
  const { from } = useLocalSearchParams<{ from?: 'vault' | 'hub' | 'setup' }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFile, setLastFile] = useState<{ name?: string; size?: number; uri?: string; mimeType?: string } | null>(null);
  const [aiLimitReached, setAiLimitReached] = useState(false);

  const processFile = async (file: { name?: string; size?: number; uri?: string; mimeType?: string }) => {
    setError(null);
    setAiLimitReached(false);
    setLoading(true);
    setLastFile(file);
    try {
      const extracted = await localImportRepo.extractCv(file);
      setExtractedCv(extracted);
      setLastFile(null);
      router.push({ pathname: '/(welcome)/45-review-import', params: from ? { from } : {} } as any);
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : 'default';
      let messageKey = 'Could not read that file. Please try again.';
      if (errMessage === 'no_file') {
        messageKey = 'No file provided. Please choose a file or take a photo.';
      } else if (errMessage === 'too_large') {
        messageKey = 'That file is over 5 MB. Please choose a smaller file.';
      } else if (errMessage === 'bad_type') {
        messageKey = 'Please choose a valid PDF, Word, JPEG, or PNG file.';
      } else if (errMessage === 'Unauthorized') {
        messageKey = 'Please log in again.';
      } else if (errMessage === 'limit_reached') {
        messageKey = 'AI draft limit reached. Please try again later.';
        setAiLimitReached(true);
      } else if (errMessage === 'network' || errMessage.toLowerCase().includes('network') || errMessage.toLowerCase().includes('fetch')) {
        messageKey = 'Network error. Please check your connection and try again.';
      } else {
        messageKey = 'Could not read that file. Please try again.';
      }
      setError(t(messageKey));
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (from === 'vault') {
      router.replace('/(tabs)/vault');
    } else if (from === 'hub') {
      router.replace('/(profile)/09-hub');
    } else if (from === 'setup') {
      router.replace('/(welcome)/43-profile-setup' as any);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(welcome)/43-profile-setup' as any);
    }
  };

  const handleChooseFile = async () => {
    setError(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ALLOWED_MIME_TYPES,
        copyToCacheDirectory: false,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (!isAllowedDocument(asset.name, asset.mimeType)) {
        setError(t('Please choose a valid PDF, Word, JPEG, or PNG file.'));
        return;
      }
      if (asset.size && asset.size > MAX_FILE_SIZE) {
        setError(t('That file is over 5 MB. Please choose a smaller file.'));
        return;
      }
      await processFile({ name: asset.name, size: asset.size, uri: asset.uri, mimeType: asset.mimeType });
    } catch {
      setError(t('Could not open the file picker. Please try again.'));
    }
  };

  const handleTakePhoto = async () => {
    setError(null);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        setError(t('Camera access was denied. You can allow camera access in settings or choose a file instead.'));
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
        setError(t('That file is over 5 MB. Please choose a smaller file.'));
        return;
      }
      await processFile({ name: 'printed-cv.jpg', size: asset.fileSize, uri: asset.uri, mimeType: 'image/jpeg' });
    } catch {
      setError(t('Could not open the camera. Please try again.'));
    }
  };

  if (loading) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <View style={styles.header}>
          <AppText style={styles.title}>{t('Import an existing CV')}</AppText>
          <AppText style={styles.subtitle}>{t('Reading your CV to find facts…')}</AppText>
        </View>
        <LoadingState label={t('Reading your CV to find facts…')} />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <Pressable
        accessibilityLabel={t('Go back')}
        accessibilityRole="button"
        onPress={handleBack}
        style={styles.backBtn}>
        <Icon icon={ChevronLeft} color={colors.primary} size={Spacing.iconSize} />
      </Pressable>

      <View style={styles.header}>
        <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>{t('Import an existing CV')}</AppText>
        <AppText style={[styles.subtitle, { color: colors.mutedText }]}>
          {t('We pull out your contact details, jobs, education, skills and results, so you do not retype them.')}
        </AppText>
      </View>

      <Card style={[styles.dropBox, { backgroundColor: colors.cardSurface, borderColor: colors.inputBorder }]}>
        <Icon icon={FileUp} color={colors.primary} size={Spacing.iconSize * 1.3} />
        <AppText style={[styles.boxTitle, { color: colors.ink }]}>{t('Choose a PDF or Word file')}</AppText>
        <AppText style={[styles.boxSubtitle, { color: colors.mutedText }]}>{t('Or take a photo of a printed CV')}</AppText>
      </Card>

      {error ? (
        <Card style={[styles.errorCard, { backgroundColor: colors.alertSurface, borderColor: colors.alertAccent }]}>
          <View style={styles.errorRow}>
            <Icon icon={AlertCircle} color={colors.alertText} size={Spacing.iconSize} />
            <AppText style={[styles.errorText, { color: colors.alertText }]}>{error}</AppText>
          </View>
          {lastFile ? <Button label={t('Retry')} onPress={() => void processFile(lastFile)} variant="ghost" /> : null}
        </Card>
      ) : null}
      {aiLimitReached ? (
        <LimitNotice message="You have reached the AI limit. Upgrade for more AI use." />
      ) : null}

      <View style={styles.actions}>
        <Button label={t('Choose file')} onPress={() => void handleChooseFile()} />
        <Button label={t('Take a photo')} onPress={() => void handleTakePhoto()} variant="ghost" />
        <Card style={styles.privacyCard}>
          <AppText style={styles.privacyText}>
            {t('We read your CV only to find facts. You review everything before anything is saved.')}
          </AppText>
        </Card>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
    paddingBottom: Spacing.large,
  },
  backBtn: {
    width: Spacing.touchTarget,
    height: Spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
  },
  header: {
    gap: Spacing.extraSmall,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  subtitle: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  dropBox: {
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    gap: Spacing.small,
    paddingVertical: Spacing.extraLarge,
  },
  boxTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
    textAlign: 'center',
  },
  boxSubtitle: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  errorCard: {
    gap: Spacing.small,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
  errorText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
    flex: 1,
  },
  privacyCard: {
    padding: Spacing.medium,
  },
  privacyText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    gap: Spacing.medium,
  },
});