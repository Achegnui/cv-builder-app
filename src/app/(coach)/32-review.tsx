import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { reviewCoachAnswer } from '@/features/coach/review';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function ReviewScreen() {
  const answers = useCvBuilderStore((state) => state.coachAnswers);
  const clearCoachAnswers = useCvBuilderStore((state) => state.clearCoachAnswers);

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Review" />
      {answers.length === 0 ? (
        <Card>
          <AppText style={styles.body}>Answer a scripted question to see your review.</AppText>
        </Card>
      ) : (
        answers.map((answer, index) => {
          const review = reviewCoachAnswer(answer);
          return (
            <View key={`${index}-${answer}`} style={styles.answerSection}>
              <Card>
                <AppText style={styles.sectionTitle}>Your answer {index + 1}</AppText>
                <AppText style={styles.body} translate={false}>{answer}</AppText>
                <AppText style={styles.body}>
                  {review.wordCount} words · {review.tooLong ? 'Too long' : 'Length looks good'}
                </AppText>
              </Card>
              {review.tooLong ? (
                <Card style={styles.warning}>
                  <AppText style={styles.warningTitle}>Too long: {review.wordCount} words</AppText>
                  <AppText style={styles.warningBody}>
                    Keep the key situation, action, and outcome; remove extra detail.
                  </AppText>
                </Card>
              ) : null}
              {!review.hasResult ? (
                <Card style={styles.warning}>
                  <AppText style={styles.warningTitle}>Result is missing</AppText>
                  <AppText style={styles.warningBody}>
                    Say what changed because of your work.
                  </AppText>
                </Card>
              ) : (
                <Card style={styles.resultCard}>
                  <AppText style={styles.resultText}>Result included</AppText>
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
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  body: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  warning: {
    backgroundColor: Colors.warningSurface,
    borderColor: Colors.warningSurface,
  },
  warningTitle: {
    color: Colors.warningText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  warningBody: {
    color: Colors.warningText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  resultCard: {
    backgroundColor: Colors.successSurface,
    borderColor: Colors.successSurface,
  },
  resultText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.bodySmall,
  },
});
