import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Icon, OnboardingScreen, useTranslate } from '@/components';
import {
  buildUpdatedPersonal,
  findProfileConflicts,
  getBasicReviewItems,
  getVaultReviewItems,
  type ConflictField,
} from '@/features/import/helpers';
import { ImportCheckRow } from '@/features/import/import-check-row';
import { ImportConflictCard } from '@/features/import/import-conflict-card';
import { useAuthStore } from '@/store/auth';
import { createProfileEntryId } from '@/features/profile/types';
import { useCvBuilderStore } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

export default function ReviewImportScreen() {
  const t = useTranslate();
  const cv = useCvBuilderStore((s) => s.extractedCv);
  const setCv = useCvBuilderStore((s) => s.setExtractedCv);
  const profile = useCvBuilderStore((s) => s.profile);
  const defaults = useCvBuilderStore((s) => s.profileDefaults);
  const updateProfile = useCvBuilderStore((s) => s.updateProfile);
  const saveDefaults = useCvBuilderStore((s) => s.saveProfileDefaults);
  const addFact = useCvBuilderStore((s) => s.addVaultFact);
  const setHasSetup = useAuthStore((s) => s.setHasCompletedProfileSetup);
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

  const toggle = (id: string) => setMap((p) => ({ ...p, [id]: !p[id] }));
  const count = Object.values(map).filter(Boolean).length;

  const commit = (res: Record<string, 'keep' | 'replace'>) => {
    if (!cv) return;
    const personal = buildUpdatedPersonal(cv, profile.personal, map, res);
    const newEducationEntries = cv.education
      .map((item, i) => ({ id: `edu-${i}`, text: item.text }))
      .filter((i) => map[i.id])
      .map((i) => ({
        id: createProfileEntryId(),
        degree: i.text,
        school: '',
        classification: '',
        gpa: '',
        startYear: '',
        endYear: '',
      }));
    const updatedEducation = [...profile.education, ...newEducationEntries];
    updateProfile({ ...profile, personal, education: updatedEducation });
    saveDefaults({ phone: personal.phone, location: personal.location, role: personal.role, link: defaults.link || personal.link });
    const vaultItemsAdded = vault.filter((i) => map[i.id]).length;
    vault.forEach((i) => { if (map[i.id]) addFact({ label: i.label, category: 'Imported from CV' }); });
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
    if (!cv) {
      if (from === 'vault') router.replace('/(tabs)/vault');
      else if (from === 'hub') router.replace('/(profile)/09-hub');
      else if (from === 'setup') router.replace('/(welcome)/43-profile-setup' as any);
      else router.replace('/(welcome)/44-import-choice' as any);
      return;
    }
    const found = findProfileConflicts(cv, profile.personal, map);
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
        <View style={styles.h}><AppText style={styles.t}>No CV imported</AppText></View>
        <Button label="Back to import" onPress={() => router.replace('/(welcome)/44-import-choice' as any)} />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen contentStyle={styles.c}>
      <Pressable accessibilityLabel={t('Go back')} accessibilityRole="button" onPress={handleBack} style={styles.back}>
        <Icon icon={ChevronLeft} color={Colors.primary} size={Spacing.iconSize} />
      </Pressable>
      <View style={styles.h}>
        <AppText accessibilityRole="header" style={styles.t}>Review what we found</AppText>
        <AppText style={styles.sub}>Nothing is saved until you confirm.</AppText>
      </View>
      <Card style={styles.card}>
        <AppText style={styles.cardTitle}>Basic info</AppText>
        {basic.map((i) => (
          <ImportCheckRow key={i.id} checked={Boolean(map[i.id])} label={i.label} onToggle={() => toggle(i.id)} unclear={i.confidence < 0.6} />
        ))}
      </Card>
      <Card style={styles.card}>
        <AppText style={styles.cardTitle}>Facts for your vault</AppText>
        {vault.map((i) => (
          <ImportCheckRow key={i.id} checked={Boolean(map[i.id])} label={i.label} onToggle={() => toggle(i.id)} unclear={i.confidence < 0.6} />
        ))}
      </Card>
      {conflicts.length > 0 ? (
        <ImportConflictCard choices={choices} conflicts={conflicts} onChoose={(f, c) => setChoices((p) => ({ ...p, [f]: c }))} onConfirm={() => commit(choices)} />
      ) : null}
      <Card style={styles.note}><AppText style={styles.noteTxt}>Saved facts start as unverified until you confirm them in the Vault.</AppText></Card>
      <View style={styles.actions}>
        <Button disabled={count === 0} label={`Save ${count} items`} onPress={handleSave} />
        <Button label="Cancel" onPress={handleBack} variant="ghost" />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  c: { gap: Spacing.sectionGap, paddingBottom: Spacing.extraLarge },
  back: { width: Spacing.touchTarget, height: Spacing.touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: Spacing.radiusPill, backgroundColor: Colors.mint },
  h: { gap: Spacing.extraSmall },
  t: { color: Colors.ink, fontFamily: Fonts.family.heading, fontSize: Fonts.size.screenTitle },
  sub: { color: Colors.mutedText, fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  card: { gap: Spacing.small },
  cardTitle: { color: Colors.ink, fontFamily: Fonts.family.heading, fontSize: Fonts.size.sectionTitle },
  note: { backgroundColor: Colors.mint, borderColor: Colors.mint, padding: Spacing.medium },
  noteTxt: { color: Colors.mutedText, fontFamily: Fonts.family.body, fontSize: Fonts.size.bodySmall },
  actions: { gap: Spacing.medium },
});
