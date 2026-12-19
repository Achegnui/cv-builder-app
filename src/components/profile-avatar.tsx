import { useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Linking from 'expo-linking';
import { Camera } from 'lucide-react-native';

import { AppText } from './app-text';
import { Button } from './button';
import { Card } from './card';
import { Icon } from './icon';
import { useProfile } from '@/data/hooks';
import { supabase } from '@/lib/supabase';
import { Colors, Fonts, Spacing } from '@/theme';

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export type ProfileAvatarProps = {
  name?: string;
  showChangeButton?: boolean;
};

export function ProfileAvatar({ name = '', showChangeButton = true }: ProfileAvatarProps) {
  const { profile, saveAvatar } = useProfile();
  const photoPath = (profile as any)?.photoPath || null;

  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [signedUrlExpiry, setSignedUrlExpiry] = useState<number>(0);
  const [urlLoading, setUrlLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);

  const fetchSignedUrl = useCallback(async (path: string) => {
    if (!path) {
      setSignedUrl(null);
      return;
    }
    setUrlLoading(true);
    try {
      const { data, error } = await supabase.storage.from('avatars').createSignedUrl(path, 3600);
      if (error || !data?.signedUrl) {
        setSignedUrl(null);
      } else {
        setSignedUrl(data.signedUrl);
        setSignedUrlExpiry(Date.now() + 3500 * 1000);
      }
    } catch {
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

  const handleImageError = () => {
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
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPermissionDenied(true);
        setPhotoError('Allow photo library access to choose a profile photo.');
        setUploading(false);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled) {
        setUploading(false);
        return;
      }

      const asset = result.assets[0];
      const manipResult = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 512, height: 512 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );

      const response = await fetch(manipResult.uri);
      const arrayBuffer = await response.arrayBuffer();
      if (arrayBuffer.byteLength > 2 * 1024 * 1024) {
        throw new Error('Upload failed. Try again.');
      }

      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id;
      if (!userId) {
        throw new Error('No session. Please log in.');
      }

      const path = `${userId}/avatar.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, arrayBuffer, {
          upsert: true,
          contentType: 'image/jpeg',
        });

      if (uploadError) {
        throw uploadError;
      }

      await saveAvatar(path);
    } catch (error) {
      console.error('Could not upload profile photo:', error);
      setPhotoError('Upload failed. Try again.');
    } finally {
      setUploading(false);
    }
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
      await saveAvatar(null);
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
          <View style={styles.avatar}>
            {uploading ? (
              <ActivityIndicator color={Colors.darkTealText} size="small" />
            ) : (
              <AppText accessibilityLabel="Your profile photo" style={styles.initials}>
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
            style={styles.avatar}
          />
        )}
        <View style={styles.cameraBadge}>
          {uploading ? (
            <ActivityIndicator color={Colors.cardSurface} size="small" />
          ) : (
            <Icon icon={Camera} color={Colors.cardSurface} size={Spacing.iconSize - Spacing.extraSmall} />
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
          <AppText style={styles.changeText}>Change photo</AppText>
        </Pressable>
      ) : null}

      {photoError ? (
        <View style={styles.errorContainer}>
          <AppText accessibilityRole="alert" style={styles.error}>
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
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <AppText accessibilityRole="header" style={styles.sectionTitle}>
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
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <AppText accessibilityRole="header" style={styles.sectionTitle}>
              Remove photo?
            </AppText>
            <AppText style={styles.description}>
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
    backgroundColor: Colors.mint,
  },
  initials: {
    color: Colors.darkTealText,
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
    borderColor: Colors.pageBackground,
    backgroundColor: Colors.primary,
  },
  changeLink: {
    paddingVertical: Spacing.extraSmall,
  },
  changeText: {
    color: Colors.primary,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  errorContainer: {
    alignItems: 'center',
    gap: Spacing.extraSmall,
  },
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  sectionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.screenPadding,
    backgroundColor: Colors.overlay,
  },
  modalCard: {
    width: '100%',
    gap: Spacing.small,
  },
});

