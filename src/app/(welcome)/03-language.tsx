import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, LoadingState, OnboardingScreen, useTranslate } from '@/components';
import { useLanguage } from '@/data/hooks';
import type { Language } from '@/localization/messages';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function LanguageScreen() {
  const { colors } = useTheme();
  const { language: savedLanguage, getLanguage, setLanguage: saveLanguage } = useLanguage();
  const [language, setLanguage] = useState<Language>(savedLanguage);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const t = useTranslate();

  useEffect(() => {
    let isMounted = true;

    getLanguage()
      .then((loadedLanguage) => {
        if (isMounted) {
          setLanguage(loadedLanguage);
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
  }, [getLanguage]);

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

  if (isLoading) {
    return <LoadingState label="Loading your saved language…" />;
  }

  return (
    <OnboardingScreen>
      <View style={styles.intro}>
        <AppText style={[styles.title, { color: colors.ink }]}>Choose your language</AppText>
        <AppText style={[styles.subtitle, { color: colors.mutedText }]}>CV conventions follow your choice.</AppText>
      </View>

      <Pressable
        accessibilityLabel={t('English')}
        accessibilityRole="button"
        accessibilityState={{ selected: language === 'English' }}
        disabled={isLoading || isSaving}
        onPress={() => setLanguage('English')}>
        <Card style={[styles.languageCard, language === 'English' && [styles.selectedCard, { borderColor: colors.primary, backgroundColor: colors.mint }]]}>
          <AppText style={[styles.languageLabel, { color: colors.ink }, language === 'English' && [styles.selectedLabel, { color: colors.darkTealText }]]}>
            English
          </AppText>
        </Card>
      </Pressable>

      <Pressable
        accessibilityLabel={t('Français')}
        accessibilityRole="button"
        accessibilityState={{ selected: language === 'Français' }}
        disabled={isLoading || isSaving}
        onPress={() => setLanguage('Français')}>
        <Card style={[styles.languageCard, language === 'Français' && [styles.selectedCard, { borderColor: colors.primary, backgroundColor: colors.mint }]]}>
          <AppText style={[styles.languageLabel, { color: colors.ink }, language === 'Français' && [styles.selectedLabel, { color: colors.darkTealText }]]}>
            Français
          </AppText>
        </Card>
      </Pressable>

      <AppText style={[styles.helper, { color: colors.mutedText }]}>You can change this later in Settings.</AppText>
      {errorMessage ? (
        <AppText accessibilityRole="alert" style={[styles.error, { color: colors.alertText }]}>
          {errorMessage}
        </AppText>
      ) : null}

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
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
    lineHeight: Fonts.size.screenTitle + Spacing.small,
  },
  subtitle: {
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
  },
  languageLabel: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  selectedLabel: {},
  helper: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.label,
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  actions: {
    marginTop: 'auto',
    paddingTop: Spacing.large,
  },
});

