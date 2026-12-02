import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, OnboardingScreen } from '@/components';
import { loadLanguage, saveLanguage, type Language } from '@/store/language';
import { Colors, Fonts, Spacing } from '@/theme';

export default function LanguageScreen() {
  const [language, setLanguage] = useState<Language>('English');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    loadLanguage()
      .then((savedLanguage) => {
        if (isMounted) {
          setLanguage(savedLanguage);
        }
      })
      .catch(() => {
        if (isMounted) {
          setErrorMessage('Your saved language could not be loaded. Please try again.');
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const continueWithLanguage = async () => {
    setIsSaving(true);
    setErrorMessage('');

    try {
      await saveLanguage(language);
      router.navigate('/(welcome)/04-sign-up');
    } catch {
      setErrorMessage('Your language could not be saved. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <OnboardingScreen>
      <View style={styles.intro}>
        <Text style={styles.title}>Choose your language</Text>
        <Text style={styles.subtitle}>CV conventions follow your choice.</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: language === 'English' }}
        disabled={isLoading || isSaving}
        onPress={() => setLanguage('English')}>
        <Card style={[styles.languageCard, language === 'English' && styles.selectedCard]}>
          <Text style={[styles.languageLabel, language === 'English' && styles.selectedLabel]}>
            English
          </Text>
        </Card>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: language === 'Français' }}
        disabled={isLoading || isSaving}
        onPress={() => setLanguage('Français')}>
        <Card style={[styles.languageCard, language === 'Français' && styles.selectedCard]}>
          <Text style={[styles.languageLabel, language === 'Français' && styles.selectedLabel]}>
            Français
          </Text>
        </Card>
      </Pressable>

      <Text style={styles.helper}>You can change this later in Settings.</Text>
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

      <View style={styles.actions}>
        <Button
          disabled={isLoading || isSaving}
          label={isSaving ? 'Saving…' : 'Continue'}
          onPress={continueWithLanguage}
        />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: Spacing.small,
    marginTop: Spacing.sectionGap,
    marginBottom: Spacing.small,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    lineHeight: Fonts.size.screenTitle + Spacing.small,
  },
  subtitle: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
    lineHeight: Fonts.size.body + Spacing.small,
  },
  languageCard: {
    minHeight: Spacing.touchTarget,
    justifyContent: 'center',
    borderWidth: Spacing.hairline,
  },
  selectedCard: {
    borderWidth: Spacing.hairline * 2,
    borderColor: Colors.primary,
    backgroundColor: Colors.mint,
  },
  languageLabel: {
    color: Colors.ink,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  selectedLabel: {
    color: Colors.darkTealText,
  },
  helper: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.label,
  },
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    marginTop: 'auto',
    paddingTop: Spacing.large,
  },
});
