import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { AlertCircle, ChevronLeft, FileUp } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Icon, LoadingState, OnboardingScreen, useTranslate } from '@/components';
import { MAX_FILE_SIZE } from '@/features/import/extract';
import { localImportRepo } from '@/data/repositories/importRepo';
import { useImport } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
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
  const { setExtractedCv } = useImport();
  const { from } = useLocalSearchParams<{ from?: 'vault' | 'hub' | 'setup' }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFile, setLastFile] = useState<{ name?: string; size?: number; uri?: string; mimeType?: string } | null>(null);

  const processFile = async (file: { name?: string; size?: number; uri?: string; mimeType?: string }) => {
    setError(null);
    setLoading(true);
    setLastFile(file);
    try {
      const extracted = await localImportRepo.extractCv(file);
      setExtractedCv(extracted);
      setLastFile(null);
      router.push({ pathname: '/(welcome)/45-review-import', params: from ? { from } : {} } as any);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not read that file. Please try again.');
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
        setError('Please choose a PDF or Word file (.pdf, .doc, or .docx).');
        return;
      }
      if (asset.size && asset.size > MAX_FILE_SIZE) {
        setError('That file is over 10 MB. Please choose a smaller file.');
        return;
      }
      await processFile({ name: asset.name, size: asset.size, uri: asset.uri, mimeType: asset.mimeType });
    } catch {
      setError('Could not open the file picker. Please try again.');
    }
  };

  const handleTakePhoto = async () => {
    setError(null);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        setError('Camera access was denied. You can allow camera access in settings or choose a file instead.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
        setError('That photo is over 10 MB. Please try a smaller photo.');
        return;
      }
      await processFile({ name: 'printed-cv.jpg', size: asset.fileSize, uri: asset.uri, mimeType: 'image/jpeg' });
    } catch {
      setError('Could not open the camera. Please try again.');
    }
  };

  if (loading) {
    return (
      <OnboardingScreen contentStyle={styles.content}>
        <View style={styles.header}>
          <AppText style={styles.title}>Import an existing CV</AppText>
          <AppText style={styles.subtitle}>Reading your CV to find facts…</AppText>
        </View>
        <LoadingState label="Checking your CV…" />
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
        <Icon icon={ChevronLeft} color={Colors.primary} size={Spacing.iconSize} />
      </Pressable>

      <View style={styles.header}>
        <AppText accessibilityRole="header" style={styles.title}>Import an existing CV</AppText>
        <AppText style={styles.subtitle}>
          We pull out your contact details, jobs, education, skills and results, so you do not retype them.
        </AppText>
      </View>

      <Card style={styles.dropBox}>
        <Icon icon={FileUp} color={Colors.primary} size={Spacing.iconSize * 1.3} />
        <AppText style={styles.boxTitle}>Choose a PDF or Word file</AppText>
        <AppText style={styles.boxSubtitle}>Or take a photo of a printed CV</AppText>
      </Card>

      {error ? (
        <Card style={styles.errorCard}>
          <View style={styles.errorRow}>
            <Icon icon={AlertCircle} color={Colors.alertText} size={Spacing.iconSize} />
            <AppText style={styles.errorText}>{error}</AppText>
          </View>
          {lastFile ? <Button label="Retry" onPress={() => void processFile(lastFile)} variant="ghost" /> : null}
        </Card>
      ) : null}

      <View style={styles.actions}>
        <Button label="Choose file" onPress={() => void handleChooseFile()} />
        <Button label="Take a photo" onPress={() => void handleTakePhoto()} variant="ghost" />
        <Card style={styles.privacyCard}>
          <AppText style={styles.privacyText}>
            We read your CV only to find facts. You review everything before anything is saved.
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
    backgroundColor: Colors.mint,
  },
  header: {
    gap: Spacing.extraSmall,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  subtitle: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  dropBox: {
    alignItems: 'center',
    backgroundColor: Colors.cardSurface,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.inputBorder,
    gap: Spacing.small,
    paddingVertical: Spacing.extraLarge,
  },
  boxTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
    textAlign: 'center',
  },
  boxSubtitle: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  errorCard: {
    backgroundColor: Colors.alertSurface,
    borderColor: Colors.alertAccent,
    gap: Spacing.small,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
  errorText: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
    flex: 1,
  },
  privacyCard: {
    backgroundColor: Colors.mint,
    borderColor: Colors.mint,
    padding: Spacing.medium,
  },
  privacyText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    gap: Spacing.medium,
  },
});