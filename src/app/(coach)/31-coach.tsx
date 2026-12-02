import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, OnboardingScreen, ScreenHeader, TextField } from '@/components';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

const questions = [
  'Tell me about a time you led a team on a project.',
  'What was your goal, and what changed because of your work?',
];

export default function CoachScreen() {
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
      <Text style={styles.intro}>I ask and review. You write your own answers.</Text>
      {answers.map((savedAnswer, index) => (
        <View key={`${index}-${savedAnswer}`} style={styles.exchange}>
          <Card style={styles.coachBubble}>
            <Text style={styles.coachText}>{questions[index]}</Text>
          </Card>
          <Card style={styles.answerBubble}>
            <Text style={styles.answerText}>{savedAnswer}</Text>
          </Card>
        </View>
      ))}
      {questionIndex < questions.length ? (
        <>
          <Card style={styles.coachBubble}>
            <Text style={styles.coachText}>{questions[questionIndex]}</Text>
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
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button label="Send" onPress={sendAnswer} />
        </>
      ) : (
        <Card>
          <Text style={styles.coachText}>You have answered the scripted questions.</Text>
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
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  exchange: {
    gap: Spacing.sectionGap,
  },
  coachBubble: {
    alignSelf: 'flex-start',
    maxWidth: '90%',
    backgroundColor: Colors.mint,
    borderColor: Colors.mint,
  },
  answerBubble: {
    alignSelf: 'flex-end',
    maxWidth: '90%',
  },
  coachText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  answerText: {
    color: Colors.ink,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.body,
  },
  answerInput: {
    minHeight: Spacing.buttonHeight * 2,
    paddingTop: Spacing.medium,
  },
  error: {
    color: Colors.alertText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
