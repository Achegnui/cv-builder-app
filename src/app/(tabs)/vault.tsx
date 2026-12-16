import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, DataState, EmptyState, OnboardingScreen, useTranslate } from '@/components';
import { useVault } from '@/data/hooks';
import type { VaultFact } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function VaultScreen() {
  const { vaultFacts: facts, setVaultFactVerified, loading, error, refetch } = useVault();
  const { addedCount } = useLocalSearchParams<{ addedCount?: string }>();
  const addedNum = addedCount ? Number(addedCount) : 0;


  return (
    <DataState loading={loading} error={error} onRetry={refetch}>
      <OnboardingScreen contentStyle={styles.content}>
      <View style={styles.heading}>
        <AppText style={styles.title}>Evidence vault</AppText>
        <AppText style={styles.description}>
          Facts the AI is allowed to use. Verified means you confirmed it.
        </AppText>
      </View>

      {addedNum > 0 ? (
        <Card style={styles.bannerCard}>
          <AppText style={styles.bannerText}>
            {addedNum} fact{addedNum === 1 ? '' : 's'} added as unverified
          </AppText>
        </Card>
      ) : null}

      {facts.length ? (
        facts.map((fact) => (
          <VaultFactRow
            key={fact.id}
            fact={fact}
            onToggle={() => setVaultFactVerified(fact.id, !fact.verified)}
          />
        ))
      ) : (
        <EmptyState
          action={<Button label="Add a fact" onPress={() => router.navigate('/(doctor)/26-add-fact')} />}
          description="Add a fact you can stand behind."
          title="Your vault is empty"
        />
      )}

      <Button
        label="Import facts from a CV"
        onPress={() => router.push({ pathname: '/(welcome)/44-import-choice', params: { from: 'vault' } } as any)}
        variant="ghost"
      />
      <Button label="Add a fact" onPress={() => router.navigate('/(doctor)/26-add-fact')} />
    </OnboardingScreen>
    </DataState>
  );
}

function VaultFactRow({ fact, onToggle }: { fact: VaultFact; onToggle: () => void }) {
  const t = useTranslate();

  return (
    <Pressable
      accessibilityLabel={`${fact.label}, ${t(fact.verified ? 'Verified' : 'Unverified')}`}
      accessibilityRole="switch"
      accessibilityState={{ checked: fact.verified }}
      onPress={onToggle}
      style={styles.factPressable}>
      <Card style={styles.factCard}>
        <View style={styles.factCopy}>
          <AppText style={styles.factLabel} translate={false}>{fact.label}</AppText>
          <AppText style={styles.description} translate={false}>{fact.category}</AppText>
          <AppText style={fact.verified ? styles.verifiedText : styles.unverifiedText}>
            {fact.verified ? 'Verified' : 'Unverified'}
          </AppText>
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
  bannerCard: {
    backgroundColor: Colors.successSurface,
    borderColor: Colors.successSurface,
  },
  bannerText: {
    color: Colors.darkTealText,
    fontFamily: Fonts.family.bodySemibold,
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
