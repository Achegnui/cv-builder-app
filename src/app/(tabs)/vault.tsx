import { router, useLocalSearchParams } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, View, Platform, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/app-text';

import { Button, Card, DataState, EmptyState, ThemeToggle, useTranslate } from '@/components';
import { useVault } from '@/data/hooks';
import type { VaultFact } from '@/store/cv-builder';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function VaultScreen() {
  const { colors } = useTheme();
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
      <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.pageBackground }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoiding}>
          <View style={styles.topToggleContainer}>
            <ThemeToggle />
          </View>
          <FlatList
            data={facts}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.content}
            ListHeaderComponent={
              <View style={styles.headerContainer}>
                <View style={styles.heading}>
                  <AppText style={[styles.title, { color: colors.ink }]}>Evidence vault</AppText>
                  <AppText style={[styles.description, { color: colors.mutedText }]}>
                    Facts the AI is allowed to use. Verified means you confirmed it.
                  </AppText>
                </View>

                {addedNum > 0 ? (
                  <Card style={[styles.bannerCard, { backgroundColor: colors.successSurface, borderColor: colors.successSurface }]}>
                    <AppText style={[styles.bannerText, { color: colors.darkTealText }]}>
                      {addedNum} fact{addedNum === 1 ? '' : 's'} added as unverified
                    </AppText>
                  </Card>
                ) : null}
              </View>
            }
            ListEmptyComponent={
              <EmptyState
                action={<Button label="Add a fact" onPress={() => router.navigate('/(doctor)/26-add-fact')} />}
                description="Add a fact you can stand behind."
                title="Your vault is empty"
              />
            }
            ListFooterComponent={
              <View style={styles.footerContainer}>
                <Button
                  label="Import facts from a CV"
                  onPress={() => router.push({ pathname: '/(welcome)/44-import-choice', params: { from: 'vault' } } as any)}
                  variant="ghost"
                />
                <Button label="Add a fact" onPress={() => router.navigate('/(doctor)/26-add-fact')} />
              </View>
            }
            renderItem={({ item: fact }) => (
              <VaultFactRow
                fact={fact}
                onToggle={() => setVaultFactVerified(fact.id, !fact.verified)}
                onDelete={() => handleDelete(fact)}
              />
            )}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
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
  const { colors } = useTheme();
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
          <AppText style={[styles.factLabel, { color: colors.ink }]} translate={false}>
            {fact.value ? `${fact.label}: ${fact.value}${fact.unit ? ` ${fact.unit}` : ''}` : fact.label}
          </AppText>
          <AppText style={[styles.description, { color: colors.mutedText }]} translate={false}>{fact.category}</AppText>
          <AppText style={[fact.verified ? styles.verifiedText : styles.unverifiedText, { color: fact.verified ? colors.darkTealText : colors.warningText }]}>
            {fact.verified ? 'Verified' : 'Unverified'}
          </AppText>
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={`${fact.label}, ${t(fact.verified ? 'Verified' : 'Unverified')}`}
        accessibilityRole="switch"
        accessibilityState={{ checked: fact.verified }}
        onPress={onToggle}
        style={[styles.switchTrack, fact.verified ? [styles.switchOn, { backgroundColor: colors.primary }] : [styles.switchOff, { backgroundColor: colors.cardBorder }], styles.switchFixed]}>
        <View style={[styles.switchThumb, fact.verified ? [styles.thumbOn, { backgroundColor: colors.cardSurface }] : [styles.thumbOff, { backgroundColor: colors.pageBackground }]]} />
      </Pressable>
      <Pressable
        accessibilityLabel={t('Delete fact')}
        accessibilityRole="button"
        onPress={onDelete}
        style={[styles.deleteButton, styles.deleteFixed, { backgroundColor: colors.alertSurface }]}>
        <AppText style={[styles.deleteText, { color: colors.alertText }]}>Delete</AppText>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardAvoiding: {
    flex: 1,
  },
  topToggleContainer: {
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.extraSmall,
  },
  headerContainer: {
    gap: Spacing.sectionGap,
    marginBottom: Spacing.sectionGap,
  },
  footerContainer: {
    gap: Spacing.sectionGap,
    marginTop: Spacing.sectionGap,
  },
  content: {
    gap: Spacing.sectionGap,
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.medium,
    paddingBottom: Spacing.extraLarge,
  },
  heading: {
    gap: Spacing.small,
  },
  title: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.screenTitle,
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  bannerCard: {},
  bannerText: {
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
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  verifiedText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
  unverifiedText: {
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
  },
  switchOff: {
    alignItems: 'flex-start',
  },
  switchThumb: {
    width: Spacing.medium,
    height: Spacing.medium,
    borderRadius: Spacing.radiusPill,
  },
  thumbOn: {},
  thumbOff: {},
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteText: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
});
