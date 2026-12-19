import { useState } from 'react';
import { router } from 'expo-router';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button, Card, OnboardingScreen, ProfileAvatar, ScreenHeader, TextField } from '@/components';
import { sampleCvs, sampleHealthIssues, sampleVaultFacts } from '@/dev/sampleData';
import { useSession, useAuthActions } from '@/data/hooks';
import { useCvBuilderStore } from '@/store/cv-builder';
import { supabase } from '@/lib/supabase';
import { Colors, Fonts, Spacing } from '@/theme';

export default function AccountScreen() {
  const { user } = useSession();
  const { updateUser: updateProfile, deleteAccount: clearAccountData } = useAuthActions();
  const [name, setName] = useState(user?.name ?? '');
  const [nameError, setNameError] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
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
    setDeleting(true);
    setDeleteError('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id;
      if (userId) {
        try {
          await supabase.storage.from('avatars').remove([`${userId}/avatar.jpg`]);
        } catch {}
      }
      await clearAccountData();
      setDeleteOpen(false);
      router.replace('/(welcome)/02-welcome');
    } catch (error) {
      console.error('Could not delete account data:', error);
      setDeleteError('Could not clear your data. Please try again.');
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
        <AppText accessibilityRole="alert" style={styles.error}>
          {nameError}
        </AppText>
      ) : null}
      <View style={styles.emailField}>
        <AppText style={styles.label}>Email</AppText>
        <AppText accessibilityLabel={`Email: ${user?.email ?? ''}`} style={styles.emailValue}>
          {user?.email ?? ''}
        </AppText>
      </View>
      <AppText style={styles.helperText}>Changing your email needs a confirmation link.</AppText>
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
            style={styles.passwordRow}>
            <View style={styles.passwordCopy}>
              <AppText style={styles.sectionTitle}>Test connection</AppText>
              <AppText style={styles.helperText}>{testStatus ?? 'Test Supabase connection'}</AppText>
            </View>
            <AppText style={styles.chevron}>›</AppText>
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
            style={styles.passwordRow}>
            <View style={styles.passwordCopy}>
              <AppText style={styles.sectionTitle}>Load sample data</AppText>
              <AppText style={styles.helperText}>Populate dev sample CVs and vault facts</AppText>
            </View>
            <AppText style={styles.chevron}>›</AppText>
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
            style={styles.passwordRow}>
            <View style={styles.passwordCopy}>
              <AppText style={styles.sectionTitle}>Clear 30-day pass</AppText>
              <AppText style={styles.helperText}>Reset active pass entitlement</AppText>
            </View>
            <AppText style={styles.chevron}>›</AppText>
          </Pressable>
        </>
      ) : null}
      <Button label="Save changes" onPress={saveName} />
      {saved ? (
        <AppText accessibilityRole="alert" style={styles.success}>
          Your name has been saved.
        </AppText>
      ) : null}
      <Card style={styles.dangerCard}>
        <AppText style={styles.dangerTitle}>Delete my data</AppText>
        <AppText style={styles.dangerDescription}>
          Removes your profile, CVs and vault. This cannot be undone.
        </AppText>
        <Button
          label="Delete my data"
          onPress={() => {
            setDeleteError('');
            setDeleteOpen(true);
          }}
          variant="ghost"
        />
      </Card>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setDeleteOpen(false)}
        transparent
        visible={deleteOpen}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.confirmation}>
            <AppText accessibilityRole="header" style={styles.sectionTitle}>
              Delete all your data?
            </AppText>
            <AppText style={styles.helperText}>
              Your profile, CVs, vault facts and account details will be removed.
            </AppText>
            {deleteError ? (
              <AppText accessibilityRole="alert" style={styles.error}>
                {deleteError}
              </AppText>
            ) : null}
            <Button
              disabled={deleting}
              label="Cancel"
              onPress={() => setDeleteOpen(false)}
              variant="ghost"
            />
            <Button
              disabled={deleting}
              label={deleting ? 'Deleting…' : 'Delete my data'}
              onPress={deleteData}
            />
          </Card>
        </View>
      </Modal>
    </OnboardingScreen>
  );
}

function PressablePasswordRow() {
  const [messageVisible, setMessageVisible] = useState(false);

  return (
    <>
      <Pressable
        accessibilityLabel="Change password. Mock screen"
        accessibilityRole="button"
        onPress={() => setMessageVisible(true)}
        style={styles.passwordRow}>
        <View style={styles.passwordCopy}>
          <AppText style={styles.sectionTitle}>Change password</AppText>
          <AppText style={styles.helperText}>Mock screen</AppText>
        </View>
        <AppText style={styles.chevron}>›</AppText>
      </Pressable>
      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setMessageVisible(false)}
        transparent
        visible={messageVisible}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.confirmation}>
            <AppText accessibilityRole="header" style={styles.sectionTitle}>
              Change password
            </AppText>
            <AppText style={styles.helperText}>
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
    color: Colors.ink,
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
    borderColor: Colors.cardBorder,
    borderRadius: Spacing.radiusInput,
    backgroundColor: Colors.mint,
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  helperText: {
    color: Colors.mutedText,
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
    borderColor: Colors.cardBorder,
    borderRadius: Spacing.radiusCard,
    backgroundColor: Colors.cardSurface,
  },
  passwordCopy: {
    gap: Spacing.extraSmall,
  },
  sectionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
  chevron: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.screenTitle,
  },
  dangerCard: {
    backgroundColor: Colors.alertSurface,
    borderColor: Colors.alertSurface,
  },
  dangerTitle: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.sectionTitle,
  },
  dangerDescription: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  success: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.screenPadding,
    backgroundColor: Colors.overlay,
  },
  confirmation: {
    width: '100%',
  },
});
