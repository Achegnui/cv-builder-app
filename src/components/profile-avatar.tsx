import { useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';
import * as Linking from 'expo-linking';
import { Camera } from 'lucide-react-native';

import { AppText } from './app-text';
import { Button } from './button';
import { Card } from './card';
import { Icon } from './icon';
import { useProfile } from '@/data/hooks';
import { supabase } from '@/lib/supabase';
import { Fonts, Spacing, useTheme } from '@/theme';

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

export type ProfileAvatarProps = {
  name?: string;
  showChangeButton?: boolean;
};

export function ProfileAvatar({ name = '', showChangeButton = true }: ProfileAvatarProps) {
  const { profile, saveProfile, refetch } = useProfile();
  const photoPath = (profile as any)?.photoPath || null;
  const { colors } = useTheme();

  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [signedUrlExpiry, setSignedUrlExpiry] = useState<number>(0);
  const [urlLoading, setUrlLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);

  const handleStageError = (stage: string, error: any) => {
    if (__DEV__) {
      const message = error?.message ?? String(error);
      const status = error?.status ?? error?.statusCode ?? error?.statusText ?? 'unknown';
      const code = error?.code ?? 'unknown';
      setPhotoError(`${stage}: ${message} (status: ${status}, code: ${code})`);
    } else {
      setPhotoError('Upload failed. Try again.');
    }
    setUploading(false);
  };

  const fetchSignedUrl = useCallback(async (path: string) => {
    if (!path) {
      setSignedUrl(null);
      return;
    }
    setUrlLoading(true);
    try {
      const { data, error } = await supabase.storage.from('avatars').createSignedUrl(path, 3600);
      if (error || !data?.signedUrl) {
        throw error || new Error('Failed to create signed URL');
      }
      setSignedUrl(data.signedUrl);
      setSignedUrlExpiry(Date.now() + 3500 * 1000);
    } catch (error: any) {
      handleStageError('create signed URL', error);
      setSignedUrl(null);
    } finally {
      setUrlLoading(false);
    }
  }, []);

  useEffect(() => {
    if (photoPath) {
      void fetchSignedUrl(photoPath);
    } else {
      setSignedUrl(null);
    }
  }, [photoPath, fetchSignedUrl]);

  useEffect(() => {
    if (!photoPath || !signedUrlExpiry) return;
    const interval = setInterval(() => {
      if (Date.now() >= signedUrlExpiry) {
        void fetchSignedUrl(photoPath);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [photoPath, signedUrlExpiry, fetchSignedUrl]);

  const handleImageError = (error?: any) => {
    const err = error || new Error('Image failed to display');
    handleStageError('display', err);
    if (photoPath) {
      void fetchSignedUrl(photoPath);
    }
  };

  const handlePress = () => {
    if (photoPath) {
      setOptionsOpen(true);
    } else {
      void pickAndUploadPhoto();
    }
  };

  const pickAndUploadPhoto = async () => {
    setOptionsOpen(false);
    setPhotoError('');
    setPermissionDenied(false);
    setUploading(true);

    let asset: any;
    let manipResult: any;
    let arrayBuffer: any;
    let session: any;
    let path: string;

    // Stage 1: permission
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPermissionDenied(true);
        throw new Error('Permission denied');
      }
    } catch (error: any) {
      handleStageError('permission', error);
      return;
    }

    // Stage 2: pick
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.[0]) {
        setUploading(false);
        return;
      }

      asset = result.assets[0];
    } catch (error: any) {
      handleStageError('pick', error);
      return;
    }

    // Stage 3: resize
    try {
      manipResult = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 512, height: 512 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );
      if (!manipResult?.uri) {
        throw new Error('Resize failed');
      }
    } catch (error: any) {
      handleStageError('resize', error);
      return;
    }

    // Stage 4: read file
    try {
      const base64 = await FileSystem.readAsStringAsync(manipResult.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      arrayBuffer = base64ToArrayBuffer(base64);
    } catch (error: any) {
      handleStageError('read file', error);
      return;
    }

    // Stage 5: upload
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData?.session) {
        throw sessionError || new Error('No session. Please log in.');
      }
      session = sessionData.session;
      const userId = session.user?.id;
      if (!userId) {
        throw new Error('No session. Please log in.');
      }

      path = `${userId}/avatar.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, arrayBuffer, {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }
    } catch (error: any) {
      handleStageError('upload', error);
      return;
    }

    // Stage 6: save photo_path
    try {
      await saveProfile({ photo_path: path } as any);
      await refetch();
    } catch (error: any) {
      handleStageError('save photo_path', error);
      return;
    }

    // Stage 7: create signed URL
    try {
      const { data: signedData, error: signedError } = await supabase.storage
        .from('avatars')
        .createSignedUrl(path, 3600);
      if (signedError || !signedData?.signedUrl) {
        throw signedError || new Error('Failed to create signed URL');
      }
      setSignedUrl(signedData.signedUrl);
      setSignedUrlExpiry(Date.now() + 3500 * 1000);
    } catch (error: any) {
      handleStageError('create signed URL', error);
      return;
    }

    setUploading(false);
  };
  const confirmRemovePhoto = async () => {
    setUploading(true);
    setPhotoError('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id;
      if (userId) {
        try {
          await supabase.storage.from('avatars').remove([`${userId}/avatar.jpg`]);
        } catch {}
      }
      try {
        await saveProfile({ photo_path: null } as any);
        await refetch();
      } catch (error: any) {
        handleStageError('save photo_path', error);
        return;
      }
      setSignedUrl(null);
    } catch (error) {
      console.error('Could not remove photo:', error);
      setPhotoError('Upload failed. Try again.');
    } finally {
      setUploading(false);
      setRemoveConfirmOpen(false);
      setOptionsOpen(false);
    }
  };

  const displayName = name || profile.personal.fullName || '';
  const initials = getInitials(displayName) || '—';
  const showInitials = !signedUrl || urlLoading;

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Change profile photo"
        accessibilityRole="button"
        disabled={uploading}
        onPress={handlePress}
        style={styles.avatarButton}>
        {showInitials ? (
          <View style={[styles.avatar, { backgroundColor: colors.mint }]}>
            {uploading ? (
              <ActivityIndicator color={colors.darkTealText} size="small" />
            ) : (
              <AppText accessibilityLabel="Your profile photo" style={[styles.initials, { color: colors.darkTealText }]}>
                {initials}
              </AppText>
            )}
          </View>
        ) : (
          <Image
            accessibilityLabel="Your profile photo"
            contentFit="cover"
            onError={handleImageError}
            source={{ uri: signedUrl }}
            style={[styles.avatar, { backgroundColor: colors.mint }]}
          />
        )}
        <View style={[styles.cameraBadge, { borderColor: colors.pageBackground, backgroundColor: colors.primaryButton }]}>
          {uploading ? (
            <ActivityIndicator color={colors.primaryButtonText} size="small" />
          ) : (
            <Icon icon={Camera} color={colors.primaryButtonText} size={Spacing.iconSize - Spacing.extraSmall} />
          )}
        </View>
      </Pressable>

      {showChangeButton && photoPath ? (
        <Pressable
          accessibilityLabel="Change profile photo"
          accessibilityRole="button"
          disabled={uploading}
          onPress={handlePress}
          style={styles.changeLink}>
          <AppText style={[styles.changeText, { color: colors.tealText }]}>Change photo</AppText>
        </Pressable>
      ) : null}

      {photoError ? (
        <View style={styles.errorContainer}>
          <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
            {photoError}
          </AppText>
          {permissionDenied ? (
            <Button
              label="Open settings"
              onPress={() => void Linking.openSettings()}
              variant="ghost"
            />
          ) : (
            <Button
              disabled={uploading}
              label="Retry"
              onPress={() => void pickAndUploadPhoto()}
              variant="ghost"
            />
          )}
        </View>
      ) : null}

      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setOptionsOpen(false)}
        transparent
        visible={optionsOpen}>
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={styles.modalCard}>
            <AppText accessibilityRole="header" style={[styles.sectionTitle, { color: colors.ink }]}>
              Profile photo
            </AppText>
            <Button
              disabled={uploading}
              label="Change photo"
              onPress={() => void pickAndUploadPhoto()}
            />
            <Button
              disabled={uploading}
              label="Remove photo"
              onPress={() => {
                setOptionsOpen(false);
                setRemoveConfirmOpen(true);
              }}
              variant="ghost"
            />
            <Button
              disabled={uploading}
              label="Cancel"
              onPress={() => setOptionsOpen(false)}
              variant="ghost"
            />
          </Card>
        </View>
      </Modal>

      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setRemoveConfirmOpen(false)}
        transparent
        visible={removeConfirmOpen}>
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={styles.modalCard}>
            <AppText accessibilityRole="header" style={[styles.sectionTitle, { color: colors.ink }]}>
              Remove photo?
            </AppText>
            <AppText style={[styles.description, { color: colors.mutedText }]}>
              Are you sure you want to remove your profile photo?
            </AppText>
            <Button
              disabled={uploading}
              label={uploading ? 'Removing…' : 'Remove photo'}
              onPress={() => void confirmRemovePhoto()}
            />
            <Button
              disabled={uploading}
              label="Cancel"
              onPress={() => setRemoveConfirmOpen(false)}
              variant="ghost"
            />
          </Card>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.small,
  },
  avatarButton: {
    alignSelf: 'center',
    width: Spacing.avatarSize,
    height: Spacing.avatarSize,
  },
  avatar: {
    width: Spacing.avatarSize,
    height: Spacing.avatarSize,
    borderRadius: Spacing.avatarSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.bigNumber,
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: Spacing.touchTarget - Spacing.medium,
    height: Spacing.touchTarget - Spacing.medium,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
    borderWidth: Spacing.hairline * 3,
  },
  changeLink: {
    paddingVertical: Spacing.extraSmall,
  },
  changeText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  errorContainer: {
    alignItems: 'center',
    gap: Spacing.extraSmall,
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  sectionTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.screenPadding,
  },
  modalCard: {
    width: '100%',
    gap: Spacing.small,
  },
});


