import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, OnboardingScreen, ScreenHeader, TextField } from '@/components';
import { useVault } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function AddFactScreen() {
  const { colors } = useTheme();
  const { addFact, updateFact } = useVault();
  const { factId, label: initialLabel, value: initialValue, unit: initialUnit, place: initialPlace, verified: initialVerified } = useLocalSearchParams<{
    factId?: string;
    label?: string;
    value?: string;
    unit?: string;
    place?: string;
    verified?: string;
  }>();

  const [name, setName] = useState(initialLabel || '');
  const [value, setValue] = useState(initialValue || '');
  const [unit, setUnit] = useState(initialUnit || '');
  const [source, setSource] = useState(initialPlace || '');
  const canSave = Boolean(name.trim() && source.trim());

  const saveFact = () => {
    if (!canSave) {
      return;
    }

    if (factId) {
      const labelChanged = name.trim() !== (initialLabel || '').trim();
      const valueChanged = value.trim() !== (initialValue || '').trim();
      const unitChanged = unit.trim() !== (initialUnit || '').trim();
      const changed = labelChanged || valueChanged || unitChanged;
      const verified = changed ? false : (initialVerified === 'true');

      void updateFact(factId, {
        label: name.trim(),
        value: value.trim(),
        unit: unit.trim(),
        category: source.trim(),
        verified,
      });
    } else {
      void addFact({
        label: name.trim(),
        value: value.trim(),
        unit: unit.trim(),
        category: source.trim(),
      });
    }
    router.replace('/(tabs)/vault');
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Add a fact" />
      <AppText style={[styles.description, { color: colors.mutedText }]}>A number, tool or result you can stand behind.</AppText>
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
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
});
