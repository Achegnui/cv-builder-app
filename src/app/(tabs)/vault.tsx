import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, OnboardingScreen } from '@/components';
import { useCvBuilderStore, type VaultFact } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function VaultScreen() {
  const facts = useCvBuilderStore((state) => state.vaultFacts);
  const setVaultFactVerified = useCvBuilderStore((state) => state.setVaultFactVerified);

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <View style={styles.heading}>
        <Text style={styles.title}>Evidence vault</Text>
        <Text style={styles.description}>
          Facts the AI is allowed to use. Verified means you confirmed it.
        </Text>
      </View>

      {facts.length ? (
        facts.map((fact) => (
          <VaultFactRow
            key={fact.id}
            fact={fact}
            onToggle={() => setVaultFactVerified(fact.id, !fact.verified)}
          />
        ))
      ) : (
        <Card>
          <Text style={styles.description}>Your vault is empty. Add a fact you can stand behind.</Text>
        </Card>
      )}

      <Button label="Add a fact" onPress={() => router.navigate('/(doctor)/26-add-fact')} />
    </OnboardingScreen>
  );
}

function VaultFactRow({ fact, onToggle }: { fact: VaultFact; onToggle: () => void }) {
  return (
    <Pressable
      accessibilityLabel={`${fact.label}, ${fact.verified ? 'Verified' : 'Unverified'}`}
      accessibilityRole="switch"
      accessibilityState={{ checked: fact.verified }}
      onPress={onToggle}
      style={styles.factPressable}>
      <Card style={styles.factCard}>
        <View style={styles.factCopy}>
          <Text style={styles.factLabel}>{fact.label}</Text>
          <Text style={styles.description}>{fact.category}</Text>
          <Text style={fact.verified ? styles.verifiedText : styles.unverifiedText}>
            {fact.verified ? 'Verified' : 'Unverified'}
          </Text>
        </View>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.switchTrack, fact.verified ? styles.switchOn : styles.switchOff]}>
          <View style={[styles.switchThumb, fact.verified ? styles.thumbOn : styles.thumbOff]} />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.sectionGap,
    paddingBottom: Spacing.extraLarge,
  },
  heading: {
    gap: Spacing.small,
  },
  title: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  description: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  factPressable: {
    borderRadius: Spacing.radiusCard,
  },
  factCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
  },
  factCopy: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  factLabel: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  verifiedText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
  unverifiedText: {
    color: Colors.warningText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
  switchTrack: {
    width: Spacing.extraLarge + Spacing.large,
    height: Spacing.large,
    justifyContent: 'center',
    borderRadius: Spacing.radiusPill,
    padding: Spacing.extraSmall,
  },
  switchOn: {
    alignItems: 'flex-end',
    backgroundColor: Colors.primary,
  },
  switchOff: {
    alignItems: 'flex-start',
    backgroundColor: Colors.cardBorder,
  },
  switchThumb: {
    width: Spacing.medium,
    height: Spacing.medium,
    borderRadius: Spacing.radiusPill,
  },
  thumbOn: {
    backgroundColor: Colors.cardSurface,
  },
  thumbOff: {
    backgroundColor: Colors.pageBackground,
  },
});
