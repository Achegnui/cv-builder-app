import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { AppText, useTranslate } from '@/components/app-text';
import { FunctionsHttpError } from '@supabase/supabase-js';

import { Button, Card, LimitNotice, OnboardingScreen, ProfileFormField, ScreenHeader } from '@/components';
import { summarySchema, type SummaryForm } from '@/features/profile/schemas';
import { useProfile, useVault } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';
import { supabase } from '@/lib/supabase';
import { useLanguageStore } from '@/store/language';

export default function SummaryScreen() {
  const { colors } = useTheme();
  const { profile, updateProfile } = useProfile();
  const summary = profile.summary;
  const { vaultFacts } = useVault();
  const [noticeMessage, setNoticeMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestion, setSuggestion] = useState<{ summary: string; tips: string[] } | null>(null);
  const [aiLimitReached, setAiLimitReached] = useState(false);
  const t = useTranslate();
  const languageSetting = useLanguageStore((state) => state.language);
  const languageParam = languageSetting === 'Français' ? 'fr' : 'en';

  const { control, handleSubmit, reset, setValue } = useForm<SummaryForm>({
    defaultValues: { summary },
    resolver: zodResolver(summarySchema),
  });

  const watchedSummary = useWatch({ control, name: 'summary' });
  const currentText = watchedSummary || summary || '';
  const isNotEmpty = currentText.trim().length > 0;

  useEffect(() => reset({ summary }), [reset, summary]);

  const save = handleSubmit((values) => {
    updateProfile({ ...profile, summary: values.summary });
    router.replace('/(profile)/09-hub');
  });

  const writeOrImproveWithAi = async () => {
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
      const textVal = value ? `${title}: ${value}${unit ? ` ${unit}` : ''}` : title;
      return [textVal, place].filter(Boolean).join(' ');
    });

    const role = profile.personal.role || '';
    const draft = currentText;

    setIsGenerating(true);
    setNoticeMessage('');
    setAiLimitReached(false);
    setSuggestion(null);

    try {
      const { data, error } = await supabase.functions.invoke('draft-summary', {
        body: { draft, facts, role, language: languageParam },
      });

      if (error) {
        let statusCode = (error as any)?.status;
        let errorCode = 'failed';
        if (error instanceof FunctionsHttpError) {
          statusCode = (error as any).status;
          const body = await error.context.json().catch(() => null);
          errorCode = body?.error || error.message || 'failed';
        } else if (error && typeof error === 'object') {
          errorCode = (error as any).error || (error as any).code || (error as any).message || 'failed';
        }

        if (__DEV__) {
          console.error('draft-summary error status:', statusCode, 'code:', errorCode, error);
        }

        let message = t('Could not generate summary draft. Please try again.');
        if (errorCode === 'no_facts') {
          message = t('No verified facts available in vault.');
        } else if (errorCode === 'limit_reached') {
          message = t('AI draft limit reached. Please try again later.');
          setAiLimitReached(true);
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
        setSuggestion({
          summary: data.summary,
          tips: Array.isArray(data.tips) ? data.tips : [],
        });
        setNoticeMessage('');
      } else {
        setNoticeMessage(t('Could not generate summary draft. Please try again.'));
      }
    } catch (err: any) {
      if (__DEV__) {
        console.error('draft-summary exception:', err);
      }
      if (err?.message === 'limit_reached') {
        setNoticeMessage(t('AI draft limit reached. Please try again later.'));
        setAiLimitReached(true);
        setIsGenerating(false);
        return;
      }
      setNoticeMessage(err?.message || t('Could not generate summary draft. Please try again.'));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title={t('Summary')} />
      <AppText style={[styles.description, { color: colors.mutedText }]}>{t('Two to three lines that say who you are and what you offer.')}</AppText>
      <ProfileFormField
        control={control}
        label={t('Your summary')}
        multiline
        name="summary"
        placeholder={t('Write in your own words')}
      />
      {noticeMessage ? (
        <Card style={[styles.noticeCard, { backgroundColor: colors.alertSurface, borderColor: colors.alertSurface }]}>
          <AppText style={[styles.noticeText, { color: colors.alertText }]}>{noticeMessage}</AppText>
        </Card>
      ) : null}
      {aiLimitReached ? (
        <LimitNotice message="You have reached the AI limit. Upgrade for more AI use." />
      ) : null}
      {suggestion ? (
        <Card style={[styles.suggestionCard, { backgroundColor: colors.cardSurface, borderColor: colors.primary }]}>
          <AppText style={[styles.suggestionTitle, { color: colors.primary }]}>{t('AI Suggestion')}</AppText>
          <AppText style={[styles.suggestionText, { color: colors.ink }]} translate={false}>
            {suggestion.summary}
          </AppText>
          {suggestion.tips.length > 0 ? (
            <View style={styles.tipsContainer}>
              <AppText style={[styles.tipsTitle, { color: colors.ink }]}>{t('Tips:')}</AppText>
              {suggestion.tips.map((tip, idx) => (
                <AppText key={idx} style={[styles.tipText, { color: colors.mutedText }]} translate={false}>
                  • {tip}
                </AppText>
              ))}
            </View>
          ) : null}
          <View style={styles.suggestionActions}>
            <Button
              label={t('Keep mine')}
              onPress={() => setSuggestion(null)}
              variant="ghost"
            />
            <Button
              label={t('Use this')}
              onPress={() => {
                setValue('summary', suggestion.summary, { shouldDirty: true, shouldValidate: true });
                setSuggestion(null);
              }}
            />
          </View>
        </Card>
      ) : null}
      <Card style={[styles.hint, { backgroundColor: colors.mint, borderColor: colors.mint }]}>
        <AppText style={[styles.hintTitle, { color: colors.darkTealText }]}>{t('Need a starting point?')}</AppText>
        <AppText style={[styles.hintText, { color: colors.darkTealText }]}>{t('Use facts already in your vault. Review the draft before saving.')}</AppText>
      </Card>
      <Button
        disabled={isGenerating}
        label={isGenerating ? t('Writing…') : isNotEmpty ? t('Improve with AI') : t('Write with AI')}
        onPress={() => void writeOrImproveWithAi()}
        variant="ghost"
      />
      <AppText style={[styles.aiNote, { color: colors.mutedText }]}>{t('Your verified facts are sent to Google’s Gemini to write the draft.')}</AppText>
      <Button label={t('Save')} onPress={() => void save()} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  hint: {},
  hintTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  hintText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  aiNote: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
    textAlign: 'center',
  },
  noticeCard: {},
  noticeText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  suggestionCard: {
    gap: Spacing.medium,
  },
  suggestionTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  suggestionText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  tipsContainer: {
    gap: Spacing.extraSmall,
  },
  tipsTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
  tipText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  suggestionActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.small,
  },
});
