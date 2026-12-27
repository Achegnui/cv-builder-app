import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert, StyleSheet } from 'react-native';
import { AppText, useTranslate } from '@/components/app-text';
import { FunctionsHttpError } from '@supabase/supabase-js';

import { Button, Card, OnboardingScreen, ProfileFormField, ScreenHeader } from '@/components';
import { summarySchema, type SummaryForm } from '@/features/profile/schemas';
import { useProfile, useVault } from '@/data/hooks';
import { Colors, Fonts, Spacing } from '@/theme';
import { supabase } from '@/lib/supabase';
import { useLanguageStore } from '@/store/language';

export default function SummaryScreen() {
  const { profile, updateProfile } = useProfile();
  const summary = profile.summary;
  const { vaultFacts } = useVault();
  const [noticeMessage, setNoticeMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const t = useTranslate();
  const languageSetting = useLanguageStore((state) => state.language);
  const languageParam = languageSetting === 'Français' ? 'fr' : 'en';

  const { control, handleSubmit, reset, setValue } = useForm<SummaryForm>({
    defaultValues: { summary },
    resolver: zodResolver(summarySchema),
  });

  useEffect(() => reset({ summary }), [reset, summary]);

  const save = handleSubmit((values) => {
    updateProfile({ ...profile, summary: values.summary });
    router.replace('/(profile)/09-hub');
  });

  const writeWithAi = async () => {
    if (isGenerating) return;
    const verifiedFacts = vaultFacts.filter((fact: any) => fact.verified && (fact.label || fact.title || fact.value));
    if (verifiedFacts.length === 0) {
      setNoticeMessage(t('No verified facts available in vault.'));
      return;
    }

    const facts = verifiedFacts.map((fact: any) => {
      const title = fact.title || fact.label || '';
      const value = fact.value || '';
      const unit = fact.unit || '';
      const place = fact.place || fact.category || fact.context || '';
      return [title, value, unit, place].filter(Boolean).join(' ');
    });

    const role = profile.personal.role || '';

    setIsGenerating(true);
    setNoticeMessage('');

    try {
      const { data, error } = await supabase.functions.invoke('draft-summary', {
        body: { facts, role, language: languageParam },
      });

      if (error) {
        let errorCode = 'failed';
        if (error instanceof FunctionsHttpError) {
          const body = await error.context.json().catch(() => null);
          errorCode = body?.error || error.message || 'failed';
        } else {
          errorCode = error.message || 'failed';
        }

        let message = t('Could not generate summary draft. Please try again.');
        if (errorCode === 'no_facts') {
          message = t('No verified facts available in vault.');
        } else if (errorCode === 'limit_reached') {
          message = t('AI draft limit reached. Please try again later.');
        } else if (errorCode === 'busy') {
          message = t('AI service is busy. Please try again.');
        } else if (errorCode === 'Unauthorized') {
          message = t('Please log in again.');
        } else if (errorCode === 'failed') {
          message = t('Could not generate summary draft. Please try again.');
        }
        setNoticeMessage(message);
        return;
      }

      if (data?.ok && data?.summary) {
        const generatedSummary = data.summary;
        const currentText = control._formValues.summary || summary || '';
        if (currentText.trim().length > 0) {
          Alert.alert(
            t('Overwrite summary?'),
            t('You already have text in your summary. Do you want to replace it with the AI-generated draft?'),
            [
              { text: t('Cancel'), style: 'cancel' },
              {
                text: t('Replace'),
                onPress: () => {
                  setValue('summary', generatedSummary, { shouldDirty: true, shouldValidate: true });
                  setNoticeMessage('');
                },
              },
            ]
          );
        } else {
          setValue('summary', generatedSummary, { shouldDirty: true, shouldValidate: true });
          setNoticeMessage('');
        }
      } else {
        setNoticeMessage(t('Could not generate summary draft. Please try again.'));
      }
    } catch (err: any) {
      setNoticeMessage(err?.message || t('Could not generate summary draft. Please try again.'));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title={t('Summary')} />
      <AppText style={styles.description}>{t('Two to three lines that say who you are and what you offer.')}</AppText>
      <ProfileFormField
        control={control}
        label={t('Your summary')}
        multiline
        name="summary"
        placeholder={t('Write in your own words')}
      />
      {noticeMessage ? (
        <Card style={styles.noticeCard}>
          <AppText style={styles.noticeText}>{noticeMessage}</AppText>
        </Card>
      ) : null}
      <Card style={styles.hint}>
        <AppText style={styles.hintTitle}>{t('Need a starting point?')}</AppText>
        <AppText style={styles.hintText}>{t('Use facts already in your vault. Review the draft before saving.')}</AppText>
      </Card>
      <Button disabled={isGenerating} label={isGenerating ? t('Writing…') : t('Write with AI')} onPress={writeWithAi} variant="ghost" />
      <AppText style={styles.aiNote}>{t('Your verified facts are sent to Google\'s AI to write the draft.')}</AppText>
      <Button label={t('Save')} onPress={() => void save()} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  hint: {
    backgroundColor: Colors.mint,
    borderColor: Colors.mint,
  },
  hintTitle: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  hintText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  aiNote: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  noticeCard: {
    backgroundColor: Colors.alertSurface,
    borderColor: Colors.alertSurface,
  },
  noticeText: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
});
