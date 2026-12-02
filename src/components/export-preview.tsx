import { StyleSheet, Text, View } from 'react-native';

import type { CvProfile } from '@/features/profile/types';
import type { ExportSettings } from '@/store/cv-builder';
import { Colors, Fonts, Spacing } from '@/theme';

type ExportPreviewProps = {
  settings: ExportSettings;
  profile: CvProfile;
  compact?: boolean;
  showWatermark?: boolean;
};

const accentColors = {
  teal: Colors.primary,
  ink: Colors.ink,
  orange: Colors.alertAccent,
  plain: Colors.ink,
} as const;

export function ExportPreview({
  settings,
  profile,
  compact = false,
  showWatermark = false,
}: ExportPreviewProps) {
  const accent = settings.blackOnly ? Colors.ink : accentColors[settings.accentColor];
  const name = profile.personal.fullName.trim() || 'Your name';
  const contacts = [
    profile.personal.email,
    profile.personal.phone,
    profile.personal.location,
  ].filter(Boolean);
  const skills = Object.values(profile.skills).flat().slice(0, 4);
  const showPhotoAndBirthDate = settings.country === 'German';

  return (
    <View
      accessibilityLabel={`${settings.template} CV preview for ${settings.country}`}
      style={[
        styles.paper,
        compact ? styles.compactPaper : styles.fullPaper,
        settings.paperSize === 'A4' && styles.a4Paper,
        settings.template === 'Compact' && styles.compactTemplate,
        settings.spacing === 'Compact' && styles.tightPaper,
        settings.template === 'Academic' && styles.academicPaper,
      ]}>
        {settings.template === 'Classic' ? (
          <View style={[styles.topRule, { backgroundColor: accent }]} />
        ) : null}
      <View style={styles.header}>
        {settings.template === 'Modern' ? <View style={[styles.sideRule, { backgroundColor: accent }]} /> : null}
        <View style={styles.headerContent}>
          <Text
            numberOfLines={1}
            style={[
              styles.name,
              compact && styles.compactName,
              { color: accent },
              settings.template === 'Academic' && styles.centered,
            ]}>
            {name}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.contact, settings.template === 'Academic' && styles.centered]}>
            {contacts.length ? contacts.join(' · ') : 'Add your contact details'}
          </Text>
        </View>
        {showPhotoAndBirthDate ? (
          <View style={styles.photoSlot}>
            <Text style={styles.photoText}>Photo</Text>
          </View>
        ) : null}
      </View>
      {showPhotoAndBirthDate ? (
        <Text style={styles.birthDate}>Date of birth: not provided</Text>
      ) : null}
      <PreviewSection
        accent={accent}
        compact={compact}
        heading="SUMMARY"
        text={profile.summary.trim() || 'Your professional summary appears here.'}
      />
      <PreviewSection
        accent={accent}
        compact={compact}
        heading="EXPERIENCE"
        text={
          profile.experience[0]
            ? `${profile.experience[0].title || 'Role'} · ${profile.experience[0].company || 'Company'}`
            : 'Your experience appears here.'
        }
      />
      <PreviewSection
        accent={accent}
        compact={compact}
        heading="SKILLS"
        text={skills.length ? skills.join(' · ') : 'Your skills appear here.'}
      />
      {showWatermark ? (
        <View pointerEvents="none" style={styles.watermark}>
          <Text style={styles.watermarkText}>CV BUILDER - FREE</Text>
        </View>
      ) : null}
    </View>
  );
}

type PreviewSectionProps = {
  accent: string;
  compact: boolean;
  heading: string;
  text: string;
};

function PreviewSection({ accent, compact, heading, text }: PreviewSectionProps) {
  return (
    <View style={[styles.section, compact && styles.compactSection]}>
      <Text style={[styles.sectionHeading, { color: accent }]}>{heading}</Text>
      <Text numberOfLines={compact ? 1 : 2} style={styles.sectionText}>
        {text}
      </Text>
      <View style={styles.textLines}>
        <View style={styles.line} />
        {!compact ? <View style={[styles.line, styles.shortLine]} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    position: 'relative',
    overflow: 'hidden',
    gap: Spacing.medium,
    borderRadius: Spacing.radiusSmall,
    borderWidth: Spacing.hairline,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.cardSurface,
  },
  fullPaper: {
    minHeight: Spacing.extraLarge * 13,
    padding: Spacing.large,
  },
  compactPaper: {
    minHeight: Spacing.extraLarge * 5,
    padding: Spacing.medium,
  },
  a4Paper: {
    width: '94%',
    alignSelf: 'center',
  },
  compactTemplate: {
    gap: Spacing.small,
    padding: Spacing.medium,
  },
  tightPaper: {
    gap: Spacing.small,
  },
  academicPaper: {
    borderTopWidth: Spacing.hairline * 2,
    borderTopColor: Colors.ink,
  },
  topRule: {
    height: Spacing.small,
    marginHorizontal: -Spacing.large,
    marginTop: -Spacing.large,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
  headerContent: {
    flex: 1,
    gap: Spacing.extraSmall,
  },
  sideRule: {
    width: Spacing.small,
    alignSelf: 'stretch',
    borderRadius: Spacing.radiusSmall,
  },
  name: {
    color: Colors.ink,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
  },
  compactName: {
    fontSize: Fonts.size.bodySmall,
  },
  centered: {
    textAlign: 'center',
  },
  contact: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  photoSlot: {
    width: Spacing.extraLarge,
    height: Spacing.extraLarge,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.radiusSmall,
    borderWidth: Spacing.hairline,
    borderColor: Colors.cardBorder,
  },
  photoText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  birthDate: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  section: {
    gap: Spacing.extraSmall,
  },
  compactSection: {
    gap: Spacing.extraSmall,
  },
  sectionHeading: {
    fontFamily: Fonts.family.bodySemibold,
    fontSize: Fonts.size.small,
  },
  sectionText: {
    color: Colors.ink,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
  textLines: {
    gap: Spacing.extraSmall,
  },
  line: {
    height: Spacing.hairline,
    width: '100%',
    backgroundColor: Colors.cardBorder,
  },
  shortLine: {
    width: '72%',
  },
  watermark: {
    position: 'absolute',
    top: '56%',
    left: Spacing.medium,
    right: Spacing.medium,
    alignItems: 'center',
    transform: [{ rotate: '-22deg' }],
  },
  watermarkText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.heading,
    fontSize: Fonts.size.sectionTitle,
    opacity: 0.55,
  },
});
