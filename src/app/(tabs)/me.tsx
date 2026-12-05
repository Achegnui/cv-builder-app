import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Camera, ChevronRight, LogOut } from 'lucide-react-native';
import { Modal, Pressable, StyleSheet, View, Platform } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Icon, OnboardingScreen, useTranslate } from '@/components';
import { useSession, useAuthActions, useLanguage, useEntitlement } from '@/data/hooks';
import type { Language } from '@/localization/messages';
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

export default function MeScreen() {
  const { user } = useSession();
  const { updateUser: updateProfile, setHasSeenTour, logOut } = useAuthActions();
  const { language: savedLanguage, getLanguage, setLanguage: saveLanguage } = useLanguage();
  const t = useTranslate();
  const [language, setLanguage] = useState<Language>(savedLanguage);
  const [languageError, setLanguageError] = useState('');
  const [languageOpen, setLanguageOpen] = useState(false);
  const [logoutConfirmationOpen, setLogoutConfirmationOpen] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getLanguage()
      .then((savedLanguage) => {
        if (active) {
          setLanguage(savedLanguage);
        }
      })
      .catch((error: unknown) => {
        console.error('Could not load language settings:', error);
        if (active) {
          setLanguageError('Could not load your language preference.');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const choosePhoto = async () => {
    setPhotoError('');
    setPhotoBusy(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPhotoError('Allow photo library access to choose a profile photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
        base64: Platform.OS === 'web',
      });

      if (result.canceled) {
        return;
      }

      const asset = result.assets[0];
      if (Platform.OS === 'web') {
        updateProfile({ photoUri: asset.uri });
      } else {
        const { File, Paths } = await import('expo-file-system');
        const extension = asset.mimeType?.split('/')[1] ?? 'jpg';
        const destination = new File(Paths.document, `profile-photo-${Date.now()}.${extension}`);
        await new File(asset.uri).copy(destination);
        updateProfile({ photoUri: destination.uri });
      }
    } catch (error) {
      console.error('Could not update the profile photo:', error);
      setPhotoError('Could not save your photo. Please try again.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const changeLanguage = async (nextLanguage: Language) => {
    try {
      await saveLanguage(nextLanguage);
      setLanguage(nextLanguage);
      setLanguageError('');
      setLanguageOpen(false);
    } catch (error) {
      console.error('Could not save language settings:', error);
      setLanguageError('Could not save your language preference.');
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <Pressable
        accessibilityLabel={t('Change profile photo')}
        accessibilityRole="button"
        disabled={photoBusy}
        onPress={choosePhoto}
        style={styles.avatarButton}>
        {user?.photoUri ? (
          <Image contentFit="cover" source={{ uri: user.photoUri }} style={styles.avatar} />
        ) : (
          <View style={styles.avatar}>
            <AppText style={styles.initials}>{getInitials(user?.name ?? '') || '—'}</AppText>
          </View>
        )}
        <View style={styles.cameraBadge}>
          <Icon icon={Camera} color={Colors.cardSurface} size={Spacing.iconSize - Spacing.extraSmall} />
        </View>
      </Pressable>
      <View style={styles.userDetails}>
        <AppText accessibilityRole="header" style={styles.title}>
          {user?.name ?? 'Your profile'}
        </AppText>
        <AppText style={styles.description}>{user?.email ?? ''}</AppText>
        {photoError ? (
          <AppText accessibilityRole="alert" style={styles.error}>
            {photoError}
          </AppText>
        ) : null}
      </View>
      {(() => {
        const { isActive, expiresAt } = useEntitlement();
        const expiryDate = expiresAt ? new Date(expiresAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }) : null;
        const passDescription = isActive && expiryDate ? `Active until ${expiryDate}` : 'Not active';
        return (
          <MenuRow
            description={passDescription}
            onPress={() => router.push('/(account)/33-pricing')}
            title="30-day pass"
          />
        );
      })()}
      <MenuRow
        description="Name, email, password"
        onPress={() => router.push('/(account)/39-account')}
        title="Account"
      />
      <MenuRow
        description="What we store and why"
        onPress={() => router.push('/(account)/40-privacy')}
        title="Privacy"
      />
      <MenuRow
        description={language}
        onPress={() => setLanguageOpen(true)}
        title="Language"
      />
      <MenuRow
        description="Replay the quick guide"
        onPress={() => {
          setHasSeenTour(false);
          router.navigate('/(tabs)/home');
        }}
        title="App tour"
      />
      {languageError ? (
        <AppText accessibilityRole="alert" style={styles.error}>
          {languageError}
        </AppText>
      ) : null}
      <Pressable
        accessibilityLabel={t('Log out')}
        accessibilityRole="button"
        onPress={() => setLogoutConfirmationOpen(true)}
        style={styles.logoutButton}>
        <Icon icon={LogOut} color={Colors.primary} />
        <AppText style={styles.logoutText}>Log out</AppText>
      </Pressable>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setLanguageOpen(false)}
        transparent
        visible={languageOpen}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <AppText accessibilityRole="header" style={styles.sectionTitle}>
              Language
            </AppText>
            {(['English', 'Français'] as const).map((option) => (
              <Pressable
                accessibilityLabel={t(option)}
                accessibilityRole="button"
                accessibilityState={{ selected: language === option }}
                key={option}
                onPress={() => changeLanguage(option)}
                style={styles.languageOption}>
                <AppText style={styles.languageText}>{option}</AppText>
                {language === option ? <AppText style={styles.selectedMark}>✓</AppText> : null}
              </Pressable>
            ))}
            <Button label="Cancel" onPress={() => setLanguageOpen(false)} variant="ghost" />
          </Card>
        </View>
      </Modal>
      <Modal
        accessibilityViewIsModal
        onRequestClose={() => setLogoutConfirmationOpen(false)}
        transparent
        visible={logoutConfirmationOpen}
        animationType="fade">
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <AppText accessibilityRole="header" style={styles.sectionTitle}>
              Log out?
            </AppText>
            <AppText style={styles.description}>
              You can log back in on this device with your account details.
            </AppText>
            <Button
              label="Cancel"
              onPress={() => setLogoutConfirmationOpen(false)}
              variant="ghost"
            />
            <Button
              label="Log out"
              onPress={() => {
                logOut();
                setLogoutConfirmationOpen(false);
                router.replace('/(welcome)/02-welcome');
              }}
            />
          </Card>
        </View>
      </Modal>
    </OnboardingScreen>
  );
}

function MenuRow({
  description,
  onPress,
  title,
}: {
  description: string;
  onPress: () => void;
  title: string;
}) {
  const t = useTranslate();

  return (
    <Pressable
      accessibilityLabel={`${t(title)}. ${t(description)}`}
      accessibilityRole="button"
      onPress={onPress}
      style={styles.menuRow}>
      <View style={styles.menuCopy}>
        <AppText style={styles.sectionTitle}>{title}</AppText>
        <AppText style={styles.description}>{description}</AppText>
      </View>
      <Icon icon={ChevronRight} color={Colors.mutedText} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'stretch',
    gap: Spacing.sectionGap,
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
  userDetails: {
    alignItems: 'center',
    gap: Spacing.extraSmall,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    textAlign: 'center',
  },
  sectionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  languageOption: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sectionGap,
  },
  languageText: {
    color: Colors.ink,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  menuRow: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
    padding: Spacing.sectionGap,
    borderWidth: Spacing.hairline,
    borderColor: Colors.cardBorder,
    borderRadius: Spacing.radiusCard,
    backgroundColor: Colors.cardSurface,
  },
  menuCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  logoutButton: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.small,
    marginTop: Spacing.small,
  },
  logoutText: {
    color: Colors.primary,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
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
  modalCard: {
    width: '100%',
  },
  selectedMark: {
    color: Colors.primary,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
});
