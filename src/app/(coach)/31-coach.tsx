import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, OnboardingScreen, ScreenHeader, TextField } from '@/components';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Fonts, Spacing, useTheme } from '@/theme';

const questions = [
  'Tell me about a time you led a team on a project.',
  'What was your goal, and what changed because of your work?',
];

export default function CoachScreen() {
  const { colors } = useTheme();
  const answers = useCvBuilderStore((state) => state.coachAnswers);
  const addAnswer = useCvBuilderStore((state) => state.addCoachAnswer);
  const clearAnswers = useCvBuilderStore((state) => state.clearCoachAnswers);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const questionIndex = answers.length;

  const sendAnswer = () => {
    const trimmedAnswer = answer.trim();
    if (!trimmedAnswer) {
      setError('Write your own answer before continuing.');
      return;
    }

    addAnswer(trimmedAnswer);
    setAnswer('');
    setError('');
    if (questionIndex + 1 === questions.length) {
      router.push('/(coach)/32-review');
    }
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Coach" />
      <AppText style={[styles.intro, { color: colors.mutedText }]}>I ask and review. You write your own answers.</AppText>
      {answers.map((savedAnswer, index) => (
        <View key={`${index}-${savedAnswer}`} style={styles.exchange}>
          <Card style={[styles.coachBubble, { backgroundColor: colors.mint, borderColor: colors.mint }]}>
            <AppText style={[styles.coachText, { color: colors.darkTealText }]}>{questions[index]}</AppText>
          </Card>
          <Card style={styles.answerBubble}>
              <AppText style={[styles.answerText, { color: colors.ink }]} translate={false}>{savedAnswer}</AppText>
          </Card>
        </View>
      ))}
      {questionIndex < questions.length ? (
        <>
          <Card style={[styles.coachBubble, { backgroundColor: colors.mint, borderColor: colors.mint }]}>
            <AppText style={[styles.coachText, { color: colors.darkTealText }]}>{questions[questionIndex]}</AppText>
          </Card>
          <TextField
            label="Your answer"
            multiline
            onChangeText={setAnswer}
            placeholder="Type your answer"
            textAlignVertical="top"
            value={answer}
            style={styles.answerInput}
          />
          {error ? <AppText style={[styles.error, { color: colors.alertText }]}>{error}</AppText> : null}
          <Button label="Send" onPress={sendAnswer} />
        </>
      ) : (
        <Card>
          <AppText style={[styles.coachText, { color: colors.darkTealText }]}>You have answered the scripted questions.</AppText>
          <Button label="Review answers" onPress={() => router.push('/(coach)/32-review')} />
          <Button label="Start again" onPress={clearAnswers} variant="ghost" />
        </Card>
      )}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
  },
  intro: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  exchange: {
    gap: Spacing.sectionGap,
  },
  coachBubble: {
    alignSelf: 'flex-start',
    maxWidth: '90%',
  },
  answerBubble: {
    alignSelf: 'flex-end',
    maxWidth: '90%',
  },
  coachText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  answerText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  answerInput: {
    minHeight: Spacing.buttonHeight * 2,
    paddingTop: Spacing.medium,
  },
  error: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
