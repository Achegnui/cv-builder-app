import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';

import { Button, Card, DataState, EmptyState, OnboardingScreen, useTranslate } from '@/components';
import { useVault } from '@/data/hooks';
import type { VaultFact } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function VaultScreen() {
  const { vaultFacts: facts, setVaultFactVerified, removeFact, loading, error, refetch } = useVault();
  const { addedCount } = useLocalSearchParams<{ addedCount?: string }>();
  const addedNum = addedCount ? Number(addedCount) : 0;
  const t = useTranslate();

  const handleDelete = (fact: VaultFact) => {
    Alert.alert(
      t('Delete fact?'),
      `${t('Are you sure you want to delete')} "${fact.label}"?`,
      [
        { text: t('Cancel'), style: 'cancel' },
        {
          text: t('Delete'),
          style: 'destructive',
          onPress: () => {
            void removeFact(fact.id);
          },
        },
      ],
    );
  };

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
            onDelete={() => handleDelete(fact)}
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

function VaultFactRow({
  fact,
  onToggle,
  onDelete,
}: {
  fact: VaultFact;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const t = useTranslate();

  const handleEdit = () => {
    router.push({
      pathname: '/(doctor)/26-add-fact',
      params: {
        factId: fact.id,
        label: fact.label,
        value: fact.value || '',
        unit: fact.unit || '',
        place: fact.category,
        verified: String(fact.verified),
      },
    } as any);
  };

  return (
    <Card style={styles.factCard}>
      <Pressable
        accessibilityLabel={fact.label}
        accessibilityRole="button"
        onPress={handleEdit}
        style={styles.factPressable}>
        <View style={styles.factCopy}>
          <AppText style={styles.factLabel} translate={false}>
            {fact.value ? `${fact.label}: ${fact.value}${fact.unit ? ` ${fact.unit}` : ''}` : fact.label}
          </AppText>
          <AppText style={styles.description} translate={false}>{fact.category}</AppText>
          <AppText style={fact.verified ? styles.verifiedText : styles.unverifiedText}>
            {fact.verified ? 'Verified' : 'Unverified'}
          </AppText>
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={`${fact.label}, ${t(fact.verified ? 'Verified' : 'Unverified')}`}
        accessibilityRole="switch"
        accessibilityState={{ checked: fact.verified }}
        onPress={onToggle}
        style={[styles.switchTrack, fact.verified ? styles.switchOn : styles.switchOff, styles.switchFixed]}>
        <View style={[styles.switchThumb, fact.verified ? styles.thumbOn : styles.thumbOff]} />
      </Pressable>
      <Pressable
        accessibilityLabel={t('Delete fact')}
        accessibilityRole="button"
        onPress={onDelete}
        style={[styles.deleteButton, styles.deleteFixed]}>
        <AppText style={styles.deleteText}>Delete</AppText>
      </Pressable>
    </Card>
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
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.medium,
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
    minWidth: 0,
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
  switchFixed: {
    flexShrink: 0,
  },
  deleteFixed: {
    flexShrink: 0,
  },
  deleteButton: {
    paddingHorizontal: Spacing.small,
    paddingVertical: Spacing.extraSmall,
    borderRadius: Spacing.radiusInput,
    backgroundColor: Colors.alertSurface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteText: {
    color: Colors.alertText,
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
});
