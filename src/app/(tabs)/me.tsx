import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ChevronRight, LogOut } from 'lucide-react-native';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, Icon, OnboardingScreen, ProfileAvatar, useTranslate } from '@/components';
import { useSession, useAuthActions, useLanguage, useEntitlement } from '@/data/hooks';
import type { Language } from '@/localization/messages';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function MeScreen() {
  const { colors } = useTheme();
  const { user } = useSession();
  const { setHasSeenTour, logOut } = useAuthActions();
  const { language: savedLanguage, getLanguage, setLanguage: saveLanguage } = useLanguage();
  const t = useTranslate();
  const [language, setLanguage] = useState<Language>(savedLanguage);
  const [languageError, setLanguageError] = useState('');
  const [languageOpen, setLanguageOpen] = useState(false);
  const [logoutConfirmationOpen, setLogoutConfirmationOpen] = useState(false);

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
      <ProfileAvatar name={user?.name ?? ''} />
      <View style={styles.userDetails}>
        <AppText accessibilityRole="header" style={[styles.title, { color: colors.ink }]}>
          {user?.name ?? 'Your profile'}
        </AppText>
        <AppText style={[styles.description, { color: colors.mutedText }]}>{user?.email ?? ''}</AppText>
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
        <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
          {languageError}
        </AppText>
      ) : null}
      <Pressable
        accessibilityLabel={t('Log out')}
        accessibilityRole="button"
        onPress={() => setLogoutConfirmationOpen(true)}
        style={styles.logoutButton}>
        <Icon icon={LogOut} color={colors.primary} />
        <AppText style={[styles.logoutText, { color: colors.primary }]}>Log out</AppText>
      </Pressable>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setLanguageOpen(false)}
        transparent
        visible={languageOpen}>
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={styles.modalCard}>
            <AppText accessibilityRole="header" style={[styles.sectionTitle, { color: colors.ink }]}>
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
                <AppText style={[styles.languageText, { color: colors.ink }]}>{option}</AppText>
                {language === option ? <AppText style={[styles.selectedMark, { color: colors.primary }]}>✓</AppText> : null}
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
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={styles.modalCard}>
            <AppText accessibilityRole="header" style={[styles.sectionTitle, { color: colors.ink }]}>
              Log out?
            </AppText>
            <AppText style={[styles.description, { color: colors.mutedText }]}>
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
  const { colors } = useTheme();
  const t = useTranslate();

  return (
    <Pressable
      accessibilityLabel={`${t(title)}. ${t(description)}`}
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.menuRow, { backgroundColor: colors.cardSurface, borderColor: colors.cardBorder }]}>
      <View style={styles.menuCopy}>
        <AppText style={[styles.sectionTitle, { color: colors.ink }]}>{title}</AppText>
        <AppText style={[styles.description, { color: colors.mutedText }]}>{description}</AppText>
      </View>
      <Icon icon={ChevronRight} color={colors.mutedText} />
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
  userDetails: {
    alignItems: 'center',
    gap: Spacing.extraSmall,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    textAlign: 'center',
  },
  sectionTitle: {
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
    borderRadius: Spacing.radiusCard,
  },
  menuCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  description: {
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
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.screenPadding,
  },
  modalCard: {
    width: '100%',
  },
  selectedMark: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
});
