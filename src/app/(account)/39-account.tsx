import { useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText, useTranslate } from '@/components/app-text';
import { Button, Card, OnboardingScreen, ProfileAvatar, ScreenHeader, TextField } from '@/components';
import { sampleCvs, sampleHealthIssues, sampleVaultFacts } from '@/dev/sampleData';
import { useSession, useAuthActions } from '@/data/hooks';
import { useCvBuilderStore } from '@/store/cv-builder';
import { useLanguageStore } from '@/store/language';
import { supabase } from '@/lib/supabase';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function AccountScreen() {
  const { colors } = useTheme();
  const t = useTranslate();
  const language = useLanguageStore((state) => state.language);
  const requiredWord = language === 'Français' ? 'SUPPRIMER' : 'DELETE';
  const { user } = useSession();
  const { updateUser: updateProfile, deleteAccount: clearAccountData } = useAuthActions();
  const [name, setName] = useState(user?.name ?? '');
  const [nameError, setNameError] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [saved, setSaved] = useState(false);
  const [testStatus, setTestStatus] = useState<string | null>(null);

  const saveName = async () => {
    const normalizedName = name.trim();
    if (normalizedName.length < 2) {
      setNameError('Enter a name with at least 2 characters.');
      setSaved(false);
      return;
    }

    try {
      await updateProfile({ name: normalizedName });
      setNameError('');
      setSaved(true);
    } catch (error) {
      console.error('Could not update name:', error);
      setNameError('Could not save name. Please try again.');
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
      <ScreenHeader onBack={() => router.back()} title="Account" />
      <ProfileAvatar name={name} />
      <TextField
        autoCapitalize="words"
        label="Full name"
        onChangeText={(value) => {
          setName(value);
          setSaved(false);
          setNameError('');
        }}
        placeholder="Your full name"
        value={name}
      />
      {nameError ? (
        <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
          {nameError}
        </AppText>
      ) : null}
      <View style={styles.emailField}>
        <AppText style={[styles.label, { color: colors.ink }]}>Email</AppText>
        <AppText accessibilityLabel={`Email: ${user?.email ?? ''}`} style={[styles.emailValue, { backgroundColor: colors.mint, borderColor: colors.cardBorder, color: colors.mutedText }]}>
          {user?.email ?? ''}
        </AppText>
      </View>
      <AppText style={[styles.helperText, { color: colors.mutedText }]}>Changing your email needs a confirmation link.</AppText>
      <PressablePasswordRow />
      {__DEV__ ? (
        <>
          <Pressable
            accessibilityLabel="Test connection. Dev build only"
            accessibilityRole="button"
            onPress={async () => {
              setTestStatus('Testing…');
              try {
                const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
                if (sessionError) {
                  setTestStatus((sessionError as any).message);
                  return;
                }
                const session = sessionData?.session;

                const { data, error } = await supabase.from('profiles').select('id').limit(1);
                const pgError = error as any;

                if (!session) {
                  if ((!data || data.length === 0) || pgError?.code === '42501' || pgError?.code === 42501) {
                    setTestStatus('Connected (not signed in)');
                  } else if (pgError) {
                    setTestStatus(pgError.message);
                  } else {
                    setTestStatus('Connected (not signed in)');
                  }
                } else {
                  if (data && data.length > 0) {
                    setTestStatus('Connected as signed-in user');
                  } else {
                    setTestStatus(pgError?.message ?? 'Empty result');
                  }
                }
              } catch (err: any) {
                setTestStatus(err?.message ?? String(err));
              }
            }}
            style={[styles.passwordRow, { backgroundColor: colors.cardSurface, borderColor: colors.cardBorder }]}>
            <View style={styles.passwordCopy}>
              <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Test connection</AppText>
              <AppText style={[styles.helperText, { color: colors.mutedText }]}>{testStatus ?? 'Test Supabase connection'}</AppText>
            </View>
            <AppText style={[styles.chevron, { color: colors.mutedText }]}>›</AppText>
          </Pressable>
          <Pressable
            accessibilityLabel="Load sample data. Dev build only"
            accessibilityRole="button"
            onPress={() => {
              useCvBuilderStore.setState({
                cvs: sampleCvs,
                vaultFacts: sampleVaultFacts,
                cvHealthScore: 82,
                cvHealthIssues: sampleHealthIssues,
              });
              setSaved(true);
            }}
            style={[styles.passwordRow, { backgroundColor: colors.cardSurface, borderColor: colors.cardBorder }]}>
            <View style={styles.passwordCopy}>
              <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Load sample data</AppText>
              <AppText style={[styles.helperText, { color: colors.mutedText }]}>Populate dev sample CVs and vault facts</AppText>
            </View>
            <AppText style={[styles.chevron, { color: colors.mutedText }]}>›</AppText>
          </Pressable>
          <Pressable
            accessibilityLabel="Clear 30-day pass. Dev build only"
            accessibilityRole="button"
            onPress={() => {
              useCvBuilderStore.setState({
                entitlement: null,
                exportSettings: {
                  ...useCvBuilderStore.getState().exportSettings,
                  exportsUnlocked: false,
                },
              });
              setSaved(true);
            }}
            style={[styles.passwordRow, { backgroundColor: colors.cardSurface, borderColor: colors.cardBorder }]}>
            <View style={styles.passwordCopy}>
              <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Clear 30-day pass</AppText>
              <AppText style={[styles.helperText, { color: colors.mutedText }]}>Reset active pass entitlement</AppText>
            </View>
            <AppText style={[styles.chevron, { color: colors.mutedText }]}>›</AppText>
          </Pressable>
        </>
      ) : null}
      <Button label="Save changes" onPress={saveName} />
      {saved ? (
        <AppText accessibilityRole="alert" style={[styles.success, { color: colors.darkTealText }]}>
          Your name has been saved.
        </AppText>
      ) : null}
      <Card style={{ backgroundColor: colors.alertSurface, borderColor: colors.alertSurface }}>
        <AppText style={[styles.dangerTitle, { color: colors.alertText }]}>{t('Delete my account')}</AppText>
        <AppText style={[styles.dangerDescription, { color: colors.alertText }]}>
          {t('This permanently deletes the login, profile, CVs, vault facts, saved jobs and photo and cannot be undone.')}
        </AppText>
        <Button
          label={t('Delete my account')}
          onPress={() => {
            setDeleteError('');
            setConfirmText('');
            setDeleteOpen(true);
          }}
          variant="ghost"
        />
      </Card>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => {
          if (!deleting) setDeleteOpen(false);
        }}
        transparent
        visible={deleteOpen}>
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={styles.confirmation}>
            <AppText accessibilityRole="header" style={[styles.sectionTitle, { color: colors.ink }]}>
              {t('Delete my account')}
            </AppText>
            <AppText style={[styles.helperText, { color: colors.mutedText }]}>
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
                <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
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
                <ActivityIndicator color={colors.primary} size="small" />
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

function PressablePasswordRow() {
  const { colors } = useTheme();
  const [messageVisible, setMessageVisible] = useState(false);

  return (
    <>
      <Pressable
        accessibilityLabel="Change password. Mock screen"
        accessibilityRole="button"
        onPress={() => setMessageVisible(true)}
        style={[styles.passwordRow, { backgroundColor: colors.cardSurface, borderColor: colors.cardBorder }]}>
        <View style={styles.passwordCopy}>
          <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Change password</AppText>
          <AppText style={[styles.helperText, { color: colors.mutedText }]}>Mock screen</AppText>
        </View>
        <AppText style={[styles.chevron, { color: colors.mutedText }]}>›</AppText>
      </Pressable>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setMessageVisible(false)}
        transparent
        visible={messageVisible}>
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={styles.confirmation}>
            <AppText accessibilityRole="header" style={[styles.sectionTitle, { color: colors.ink }]}>
              Change password
            </AppText>
            <AppText style={[styles.helperText, { color: colors.mutedText }]}>
              This is a local demo. Password changes will be available when accounts are connected.
            </AppText>
            <Button label="Close" onPress={() => setMessageVisible(false)} />
          </Card>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  label: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.label,
  },
  emailField: {
    gap: Spacing.extraSmall,
  },
  emailValue: {
    minHeight: Spacing.inputHeight,
    paddingHorizontal: Spacing.sectionGap,
    paddingVertical: Spacing.sectionGap,
    borderWidth: Spacing.hairline,
    borderRadius: Spacing.radiusInput,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  helperText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  passwordRow: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.sectionGap,
    borderWidth: Spacing.hairline,
    borderRadius: Spacing.radiusCard,
  },
  passwordCopy: {
    gap: Spacing.extraSmall,
  },
  sectionTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
  chevron: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.screenTitle,
  },
  dangerCard: {},
  dangerTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
  dangerDescription: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  success: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.screenPadding,
  },
  confirmation: {
    width: '100%',
  },
  spinnerContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.small,
  },
});
