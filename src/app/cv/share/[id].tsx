import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { AppText } from '@/components/app-text';
import { Button, Card, OnboardingScreen, ScreenHeader } from '@/components';
import { useCvShare, useEntitlement } from '@/data/hooks';
import { Fonts, Spacing, useTheme } from '@/theme';

function ShareSwitch({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={styles.switchRow}>
      <View style={styles.switchCopy}>
        <AppText style={[styles.switchLabel, { color: colors.ink }]}>{label}</AppText>
        <AppText style={[styles.description, { color: colors.mutedText }]}>{description}</AppText>
      </View>
      <View
        style={[
          styles.switchTrack,
          { backgroundColor: value ? colors.primary : colors.inputBorder },
        ]}>
        <View
          style={[
            styles.switchThumb,
            { backgroundColor: colors.cardSurface, transform: [{ translateX: value ? 20 : 0 }] },
          ]}
        />
      </View>
    </Pressable>
  );
}

export default function CvShareScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useTheme();
  const { isActive } = useEntitlement();
  const { share, loading, error, updateShare, newShare, refetch } = useCvShare(isActive ? id : undefined);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');

  const link = share ? `https://cv-builder.live/c#${share.token}` : '';

  const savePatch = async (patch: {
    enabled?: boolean;
    showEmail?: boolean;
    showPhone?: boolean;
  }) => {
    if (!id || !share) return;
    setSaving(true);
    setActionError('');
    try {
      await updateShare(share.id, id, patch);
      await refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update share link.');
    } finally {
      setSaving(false);
    }
  };

  const replaceLink = async () => {
    if (!id) return;
    setSaving(true);
    setActionError('');
    try {
      await newShare(id);
      await refetch();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not create a new link.');
    } finally {
      setSaving(false);
    }
  };

  const shareLink = async () => {
    if (!link) return;
    await Share.share({
      title: 'Share CV',
      message: link,
      url: link,
    });
  };

  return (
    <OnboardingScreen contentStyle={styles.content}>
      <ScreenHeader onBack={() => router.back()} title="Share link" subtitle="Public CV link" />

      {!isActive ? (
        <>
          <Card style={[styles.warningCard, { backgroundColor: colors.warningSurface }]}>
            <AppText style={[styles.sectionTitle, { color: colors.warningText }]}>Pro feature</AppText>
            <AppText style={[styles.description, { color: colors.warningText }]}>
              Upgrade to create and enable public CV share links.
            </AppText>
          </Card>
          <Button label="Upgrade" onPress={() => router.push('/(account)/33-pricing')} />
        </>
      ) : (
        <>
          <Card style={[styles.warningCard, { backgroundColor: colors.warningSurface }]}>
            <AppText style={[styles.sectionTitle, { color: colors.warningText }]}>Public access</AppText>
            <AppText style={[styles.description, { color: colors.warningText }]}>
              Anyone with this link can view the enabled CV, even without a CV Builder account.
            </AppText>
          </Card>

          <Card style={styles.shareCard}>
            <ShareSwitch
              label="Share link"
              description={share?.enabled ? 'The link is enabled.' : 'The link is disabled.'}
              value={Boolean(share?.enabled)}
              onChange={(enabled) => void savePatch({ enabled })}
            />
            <ShareSwitch
              label="Show email"
              description="Include your account email."
              value={Boolean(share?.showEmail)}
              onChange={(showEmail) => void savePatch({ showEmail })}
            />
            <ShareSwitch
              label="Show phone"
              description="Include the phone saved in your profile."
              value={Boolean(share?.showPhone)}
              onChange={(showPhone) => void savePatch({ showPhone })}
            />
          </Card>

          {loading ? <AppText style={[styles.description, { color: colors.mutedText }]}>Loading…</AppText> : null}
          {(error || actionError) ? (
            <AppText accessibilityRole="alert" style={[styles.description, { color: colors.alertText }]}>
              {actionError || error}
            </AppText>
          ) : null}

          {share ? (
            <>
              <View style={styles.qrWrap}>
                <View style={[styles.qrCard, { backgroundColor: '#FFFFFF' }]}>
                  <QRCode value={link} size={180} />
                </View>
              </View>
              <AppText translate={false} style={[styles.linkText, { color: colors.mutedText }]}>{link}</AppText>
              <Button disabled={saving || !share.enabled} label="Share" onPress={() => void shareLink()} />
              <Button disabled={saving} label="New link" onPress={() => void replaceLink()} variant="ghost" />
            </>
          ) : null}
        </>
      )}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.sectionGap },
  warningCard: { borderWidth: 0 },
  shareCard: { gap: 0 },
  sectionTitle: {
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  description: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.bodySmall,
  },
  switchRow: {
    minHeight: Spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.medium,
  },
  switchCopy: { flex: 1, gap: Spacing.extraSmall },
  switchLabel: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.body,
  },
  switchTrack: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
    justifyContent: 'center',
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  qrWrap: { alignItems: 'center' },
  qrCard: {
    width: 212,
    height: 212,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusCard,
  },
  linkText: {
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
    textAlign: 'center',
  },
});
