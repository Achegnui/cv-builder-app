import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, OnboardingScreen, ScreenHeader, TextField } from '@/components';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function AddFactScreen() {
  const addVaultFact = useCvBuilderStore((state) => state.addVaultFact);
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('');
  const [source, setSource] = useState('');
  const canSave = Boolean(name.trim() && value.trim() && source.trim());

  const saveFact = () => {
    if (!canSave) {
      return;
    }

    addVaultFact({
      label: `${name.trim()}: ${value.trim()}${unit.trim() ? ` ${unit.trim()}` : ''}`,
      category: source.trim(),
    });
    router.replace('/(tabs)/vault');
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Add a fact" />
      <AppText style={styles.description}>A number, tool or result you can stand behind.</AppText>
      <TextField
        autoCapitalize="sentences"
        label="What is it?"
        onChangeText={setName}
        placeholder="e.g. Monthly users"
        value={name}
      />
      <TextField label="Value" onChangeText={setValue} placeholder="500" value={value} />
      <TextField
        autoCapitalize="none"
        label="Unit, optional"
        onChangeText={setUnit}
        placeholder="users"
        value={unit}
      />
      <TextField
        autoCapitalize="sentences"
        label="Where did it happen?"
        onChangeText={setSource}
        placeholder="Project or role"
        value={source}
      />
      <Button disabled={!canSave} label="Save fact" onPress={saveFact} />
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
});
