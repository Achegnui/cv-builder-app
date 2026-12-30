import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { reviewCoachAnswer } from '@/features/coach/review';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function ReviewScreen() {
  const { colors } = useTheme();
  const answers = useCvBuilderStore((state) => state.coachAnswers);
  const clearCoachAnswers = useCvBuilderStore((state) => state.clearCoachAnswers);

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Review" />
      {answers.length === 0 ? (
        <Card>
          <AppText style={[styles.body, { color: colors.mutedText }]}>Answer a scripted question to see your review.</AppText>
        </Card>
      ) : (
        answers.map((answer, index) => {
          const review = reviewCoachAnswer(answer);
          return (
            <View key={`${index}-${answer}`} style={styles.answerSection}>
              <Card>
                <AppText style={[styles.sectionTitle, { color: colors.ink }]}>Your answer {index + 1}</AppText>
                <AppText style={[styles.body, { color: colors.mutedText }]} translate={false}>{answer}</AppText>
                <AppText style={[styles.body, { color: colors.mutedText }]}>
                  {review.wordCount} words · {review.tooLong ? 'Too long' : 'Length looks good'}
                </AppText>
              </Card>
              {review.tooLong ? (
                <Card style={[styles.warning, { backgroundColor: colors.warningSurface, borderColor: colors.warningSurface }]}>
                  <AppText style={[styles.warningTitle, { color: colors.warningText }]}>Too long: {review.wordCount} words</AppText>
                  <AppText style={[styles.warningBody, { color: colors.warningText }]}>
                    Keep the key situation, action, and outcome; remove extra detail.
                  </AppText>
                </Card>
              ) : null}
              {!review.hasResult ? (
                <Card style={[styles.warning, { backgroundColor: colors.warningSurface, borderColor: colors.warningSurface }]}>
                  <AppText style={[styles.warningTitle, { color: colors.warningText }]}>Result is missing</AppText>
                  <AppText style={[styles.warningBody, { color: colors.warningText }]}>
                    Say what changed because of your work.
                  </AppText>
                </Card>
              ) : (
                <Card style={[styles.resultCard, { backgroundColor: colors.successSurface, borderColor: colors.successSurface }]}>
                  <AppText style={[styles.resultText, { color: colors.darkTealText }]}>Result included</AppText>
                </Card>
              )}
            </View>
          );
        })
      )}
      <Button
        label="Try again"
        onPress={() => {
          clearCoachAnswers();
          router.replace('/(coach)/31-coach');
        }}
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  answerSection: {
    gap: Spacing.sectionGap,
  },
  sectionTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  body: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  warning: {},
  warningTitle: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  warningBody: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  resultCard: {},
  resultText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
});
