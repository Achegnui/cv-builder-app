import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { Button, Card, OnboardingScreen } from '@/components';
import { loadLanguage, saveLanguage, type Language } from '@/store/language';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function SettingsScreen() {
  const saveDataEnabled = useCvBuilderStore((state) => state.saveDataEnabled);
  const setSaveDataEnabled = useCvBuilderStore((state) => state.setSaveDataEnabled);
  const clearAllData = useCvBuilderStore((state) => state.clearAllData);
  const [language, setLanguage] = useState<Language>('English');
  const [languageError, setLanguageError] = useState('');
  const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleteSuccess, setDeleteSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    loadLanguage()
      .then((savedLanguage) => {
        if (active) {
          setLanguage(savedLanguage);
        }
      })
      .catch(() => {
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
    } catch {
      setLanguageError('Could not save your language preference.');
    }
  };

  const deleteData = async () => {
    try {
      await saveLanguage('English');
      clearAllData();
      setLanguage('English');
      setDeleteConfirmationOpen(false);
      setDeleteError('');
      setDeleteSuccess(true);
    } catch {
      setDeleteError('Could not clear your data. Please try again.');
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>
      <Card>
        <Text style={styles.sectionTitle}>Language</Text>
        <View style={styles.languageOptions}>
          {(['English', 'Français'] as const).map((option) => {
            const selected = language === option;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                key={option}
                onPress={() => changeLanguage(option)}
                style={[styles.languageOption, selected && styles.selectedLanguage]}>
                <Text style={[styles.languageText, selected && styles.selectedLanguageText]}>
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {languageError ? <Text style={styles.error}>{languageError}</Text> : null}
      </Card>
      <Card style={styles.settingRow}>
        <View style={styles.settingCopy}>
          <Text style={styles.sectionTitle}>Account</Text>
          <Text style={styles.description}>Email and password</Text>
        </View>
        <Text style={styles.description}>Local demo</Text>
      </Card>
      <Card style={styles.settingRow}>
        <View style={styles.settingCopy}>
          <Text style={styles.sectionTitle}>Save my data</Text>
          <Text style={styles.description}>Keep your profile on this device</Text>
        </View>
        <Switch
          accessibilityLabel="Save my data"
          accessibilityRole="switch"
          accessibilityState={{ checked: saveDataEnabled }}
          onValueChange={setSaveDataEnabled}
          trackColor={{ false: Colors.cardBorder, true: Colors.mint }}
          thumbColor={saveDataEnabled ? Colors.primary : Colors.cardSurface}
          value={saveDataEnabled}
        />
      </Card>
      <Card style={styles.settingRow}>
        <View style={styles.settingCopy}>
          <Text style={styles.sectionTitle}>Privacy</Text>
          <Text style={styles.description}>Your data stays in this local demo</Text>
        </View>
      </Card>
      <Card style={styles.dangerCard}>
        <Text style={styles.dangerTitle}>Delete all my data</Text>
        <Text style={styles.dangerDescription}>
          Removes your profile, CVs and vault. This cannot be undone.
        </Text>
        <Button
          label="Delete all my data"
          onPress={() => {
            setDeleteError('');
            setDeleteConfirmationOpen(true);
          }}
          variant="ghost"
        />
      </Card>
      {deleteSuccess ? (
        <Text accessibilityRole="alert" style={styles.success}>
          Your data has been deleted.
        </Text>
      ) : null}
      <Modal
        accessibilityViewIsModal
        onRequestClose={() => setDeleteConfirmationOpen(false)}
        transparent
        visible={deleteConfirmationOpen}
        animationType="fade">
        <View style={styles.modalBackdrop}>
          <Card style={styles.confirmation}>
            <Text style={styles.sectionTitle}>Delete all your data?</Text>
            <Text style={styles.description}>
              Your profile, CVs, vault facts and interview answers will be removed.
            </Text>
            {deleteError ? <Text style={styles.error}>{deleteError}</Text> : null}
            <Button label="Cancel" onPress={() => setDeleteConfirmationOpen(false)} variant="ghost" />
            <Button label="Delete all my data" onPress={deleteData} />
          </Card>
        </View>
      </Modal>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  sectionTitle: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  languageOptions: {
    flexDirection: 'row',
    gap: Spacing.small,
  },
  languageOption: {
    minHeight: Spacing.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: Spacing.sectionGap,
    borderWidth: Spacing.hairline,
    borderColor: Colors.cardBorder,
    borderRadius: Spacing.radiusPill,
  },
  selectedLanguage: {
    borderColor: Colors.primary,
    backgroundColor: Colors.mint,
  },
  languageText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  selectedLanguageText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.bodySemibold,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
    paddingRight: Spacing.medium,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  dangerCard: {
    backgroundColor: Colors.alertSurface,
    borderColor: Colors.alertSurface,
  },
  dangerTitle: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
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
