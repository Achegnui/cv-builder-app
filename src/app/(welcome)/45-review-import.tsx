import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Icon, OnboardingScreen, TextField, useTranslate } from '@/components';
import {
  buildUpdatedPersonal,
  findProfileConflicts,
  getBasicReviewItems,
  getVaultReviewItems,
  type ConflictField,
} from '@/features/import/helpers';
import { ImportCheckRow } from '@/features/import/import-check-row';
import { ImportConflictCard } from '@/features/import/import-conflict-card';
import { useAuthActions, useImport, useProfile } from '@/data/hooks';
import { localImportRepo } from '@/data/repositories/importRepo';
import { Fonts, Spacing, useTheme } from '@/theme';

export default function ReviewImportScreen() {
  const t = useTranslate();
  const { colors } = useTheme();
  const { extractedCv: cv, setExtractedCv: setCv } = useImport();
  const { profile } = useProfile();
  const { setHasCompletedProfileSetup: setHasSetup } = useAuthActions();
  const { from } = useLocalSearchParams<{ from?: 'vault' | 'hub' | 'setup' }>();

  const basic = getBasicReviewItems(cv);
  const vault = getVaultReviewItems(cv);
  const [map, setMap] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    [...basic, ...vault].forEach((i) => { init[i.id] = i.confidence >= 0.6; });
    return init;
  });
  const [conflicts, setConflicts] = useState<ConflictField[]>([]);
  const [choices, setChoices] = useState<Record<string, 'keep' | 'replace'>>({});
  const [editedItems, setEditedItems] = useState<Record<string, { label: string; value?: string; unit?: string }>>({});
  const [editingItem, setEditingItem] = useState<{ id: string; label: string; value?: string; unit?: string; isFact: boolean } | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editValue, setEditValue] = useState('');
  const [editUnit, setEditUnit] = useState('');

  const toggle = (id: string) => setMap((p) => ({ ...p, [id]: !p[id] }));

  const openEdit = (id: string, defaultLabel: string, isFact: boolean) => {
    const existing = editedItems[id];
    setEditingItem({ id, label: existing ? existing.label : defaultLabel, value: existing?.value || '', unit: existing?.unit || '', isFact });
    setEditLabel(existing ? existing.label : defaultLabel);
    setEditValue(existing?.value || '');
    setEditUnit(existing?.unit || '');
  };

  const getDisplayLabel = (item: { id: string; label: string; category: string }) => {
    const edited = editedItems[item.id];
    if (edited) {
      if (edited.label.trim() === '') return '';
      if (item.category === 'vault' && (edited.value || edited.unit)) {
        return `${edited.label}${edited.value ? `: ${edited.value}` : ''}${edited.unit ? ` ${edited.unit}` : ''}`;
      }
      return edited.label;
    }
    return item.label;
  };

  const isEmptied = (item: { id: string; label: string; category: string }) => {
    const disp = getDisplayLabel(item);
    return disp.trim() === '';
  };

  const count = [...basic, ...vault].filter((i) => Boolean(map[i.id]) && !isEmptied(i)).length;

  const getModifiedCv = () => {
    if (!cv) return null;
    const next = JSON.parse(JSON.stringify(cv));
    const phoneEdit = editedItems['b-phone'];
    if (phoneEdit && phoneEdit.label) next.basicInfo.phone.text = phoneEdit.label;
    const locEdit = editedItems['b-loc'];
    if (locEdit && locEdit.label) next.basicInfo.location.text = locEdit.label;
    const roleEdit = editedItems['b-role'];
    if (roleEdit && roleEdit.label) next.basicInfo.role.text = roleEdit.label;

    const mapVaultList = (list: any[], prefix: string) =>
      list.map((item: any, i: number) => {
        const id = `${prefix}-${i}`;
        const edited = editedItems[id];
        if (edited) {
          const text = edited.label.trim() === '' ? '' : (edited.value ? `${edited.label}: ${edited.value}${edited.unit ? ` ${edited.unit}` : ''}` : edited.label);
          return { ...item, text };
        }
        return item;
      });

    next.experience = mapVaultList(next.experience, 'exp');
    next.education = mapVaultList(next.education, 'edu');
    next.skills = mapVaultList(next.skills, 'skl');
    next.facts = mapVaultList(next.facts, 'fct');

    return next;
  };

  const commit = async (res: Record<string, 'keep' | 'replace'>) => {
    const modifiedCv = getModifiedCv();
    if (!modifiedCv) return;
    await localImportRepo.applyImport(modifiedCv, map, res);
    const vaultItems = getVaultReviewItems(modifiedCv);
    const vaultItemsAdded = vaultItems.filter((i) => Boolean(map[i.id]) && i.label.trim() !== '').length;
    setCv(null);
    setHasSetup(true);
    if (from === 'vault') {
      router.replace({ pathname: '/(tabs)/vault', params: { addedCount: String(vaultItemsAdded) } } as any);
    } else if (from === 'hub') {
      router.replace('/(profile)/09-hub');
    } else if (from === 'setup') {
      router.replace('/(tabs)/home');
    } else {
      router.replace('/(tabs)/home');
    }
  };

  const handleSave = () => {
    const modifiedCv = getModifiedCv();
    if (!modifiedCv) {
      if (from === 'vault') router.replace('/(tabs)/vault');
      else if (from === 'hub') router.replace('/(profile)/09-hub');
      else if (from === 'setup') router.replace('/(welcome)/43-profile-setup' as any);
      else router.replace('/(welcome)/44-import-choice' as any);
      return;
    }
    const found = findProfileConflicts(modifiedCv, profile.personal, map);
    if (found.length > 0) { setConflicts(found); return; }
    commit({});
  };

  const handleBack = () => {
    setCv(null);
    if (from === 'vault') {
      router.replace('/(tabs)/vault');
    } else if (from === 'hub') {
      router.replace('/(profile)/09-hub');
    } else if (from === 'setup') {
      router.replace('/(welcome)/43-profile-setup' as any);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(welcome)/44-import-choice' as any);
    }
  };

  if (!cv) {
    return (
      <OnboardingScreen contentStyle={styles.c}>
        <View style={styles.h}><AppText style={[styles.t, { color: colors.ink }]}>No CV imported</AppText></View>
        <Button label="Back to import" onPress={() => router.replace('/(welcome)/44-import-choice' as any)} />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen contentStyle={styles.c}>
      <Pressable accessibilityLabel={t('Go back')} accessibilityRole="button" onPress={handleBack} style={[styles.back, { backgroundColor: colors.mint }]}>
        <Icon icon={ChevronLeft} color={colors.primary} size={Spacing.iconSize} />
      </Pressable>
      <View style={styles.h}>
        <AppText accessibilityRole="header" style={[styles.t, { color: colors.ink }]}>Review what we found</AppText>
        <AppText style={[styles.sub, { color: colors.mutedText }]}>Nothing is saved until you confirm.</AppText>
      </View>
      <Card style={styles.card}>
        <AppText style={[styles.cardTitle, { color: colors.ink }]}>Basic info</AppText>
        {basic.map((i) => {
          const displayLabel = getDisplayLabel(i);
          const emptied = displayLabel.trim() === '';
          return (
            <ImportCheckRow
              key={i.id}
              checked={Boolean(map[i.id]) && !emptied}
              label={displayLabel || '(Emptied)'}
              onToggle={() => {
                if (!emptied) toggle(i.id);
              }}
              onEdit={() => openEdit(i.id, i.label.includes(': ') ? i.label.split(': ')[1] : i.label, false)}
              unclear={i.confidence < 0.6}
            />
          );
        })}
      </Card>
      <Card style={styles.card}>
        <AppText style={[styles.cardTitle, { color: colors.ink }]}>Facts for your vault</AppText>
        {vault.map((i) => {
          const displayLabel = getDisplayLabel(i);
          const emptied = displayLabel.trim() === '';
          return (
            <ImportCheckRow
              key={i.id}
              checked={Boolean(map[i.id]) && !emptied}
              label={displayLabel || '(Emptied)'}
              onToggle={() => {
                if (!emptied) toggle(i.id);
              }}
              onEdit={() => openEdit(i.id, i.label, true)}
              unclear={i.confidence < 0.6}
            />
          );
        })}
      </Card>
      {conflicts.length > 0 ? (
        <ImportConflictCard choices={choices} conflicts={conflicts} onChoose={(f, c) => setChoices((p) => ({ ...p, [f]: c }))} onConfirm={() => commit(choices)} />
      ) : null}
      <Card style={[styles.note, { backgroundColor: colors.mint, borderColor: colors.mint }]}><AppText style={[styles.noteTxt, { color: colors.mutedText }]}>Saved facts start as unverified until you confirm them in the Vault.</AppText></Card>
      <View style={styles.actions}>
        <Button disabled={count === 0} label={`Save ${count} items`} onPress={handleSave} />
        <Button label="Cancel" onPress={handleBack} variant="ghost" />
      </View>

      <Modal
        accessibilityViewIsModal
        animationType="fade"
        onRequestClose={() => setEditingItem(null)}
        transparent
        visible={Boolean(editingItem)}>
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Card style={styles.modalCard}>
            <AppText accessibilityRole="header" style={[styles.modalTitle, { color: colors.ink }]}>{t('Edit item')}</AppText>
            <TextField
              label={t('What is it?')}
              value={editLabel}
              onChangeText={setEditLabel}
            />
            {editingItem?.isFact ? (
              <>
                <TextField
                  label={t('Value')}
                  value={editValue}
                  onChangeText={setEditValue}
                />
                <TextField
                  label={t('Unit, optional')}
                  value={editUnit}
                  onChangeText={setEditUnit}
                />
              </>
            ) : null}
            <View style={styles.modalActions}>
              <Button label={t('Cancel')} onPress={() => setEditingItem(null)} variant="ghost" />
              <Button
                label={t('Save')}
                onPress={() => {
                  if (editingItem) {
                    setEditedItems((prev) => ({
                      ...prev,
                      [editingItem.id]: {
                        label: editLabel.trim(),
                        value: editValue.trim(),
                        unit: editUnit.trim(),
                      },
                    }));
                  }
                  setEditingItem(null);
                }}
              />
            </View>
          </Card>
        </View>
      </Modal>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  c: { gap: Spacing.sectionGap, paddingBottom: Spacing.extraLarge },
  back: { width: Spacing.touchTarget, height: Spacing.touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: Spacing.radiusPill },
  h: { gap: Spacing.extraSmall },
  t: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.screenTitle },
  sub: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  card: { gap: Spacing.small },
  cardTitle: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  note: { padding: Spacing.medium },
  noteTxt: { fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  actions: { gap: Spacing.medium },
  modalBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.large },
  modalCard: { width: '100%', maxWidth: 420, gap: Spacing.medium },
  modalTitle: { fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  modalActions: { flexDirection: 'row', gap: Spacing.small, justifyContent: 'flex-end' },
});
