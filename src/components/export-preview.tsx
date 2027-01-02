import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { AppText, useTranslate } from '@/components/app-text';
import type { CvProfile } from '@/features/profile/types';
import type { Cv, ExportSettings } from '@/store/cv-builder';
import { applyCvContent } from '@/features/cv/content';
import { Colors, Fonts, Spacing, useLoadedFont } from '@/theme';

type ExportPreviewProps = {
  settings: ExportSettings;
  profile: CvProfile;
  cv?: Cv;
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
  cv,
  compact = false,
  showWatermark = false,
}: ExportPreviewProps) {
  const t = useTranslate();
  const loadedFont = useLoadedFont(settings.fontId || 'inter');
  const accent = settings.blackOnly ? Colors.ink : accentColors[settings.accentColor];
  const filteredProfile = applyCvContent(profile, cv?.content);
  const name = filteredProfile.personal.fullName.trim() || t('Your name');
  const contacts = [
    filteredProfile.personal.email,
    filteredProfile.personal.phone,
    filteredProfile.personal.location,
  ].filter(Boolean);
  const skills = Object.values(filteredProfile.skills).flat();
  const showPhotoAndBirthDate = settings.country === 'German';
  const roleLine = filteredProfile.experience.length
    ? filteredProfile.experience.map((e) => `${e.title || t('Role')} · ${e.company || t('Company')}`).join('\n')
    : t('Your experience appears here.');
  const educationLine = filteredProfile.education.length
    ? filteredProfile.education.map((ed) => `${ed.degree || t('Degree')} · ${ed.school || t('School')}`).join('\n')
    : t('Your education appears here.');
  const projectLine = filteredProfile.projects.length
    ? filteredProfile.projects.map((p) => `${p.title || t('Project')}${p.stack ? ` · ${p.stack}` : ''}`).join('\n')
    : '';
  const summaryLine = filteredProfile.summary.trim() || t('Your professional summary appears here.');
  const skillsLine = skills.length ? skills.join(' · ') : t('Your skills appear here.');

  return (
    <View
      accessibilityLabel={`${t(settings.template)} ${t('CV preview for')} ${t(settings.country)}`}
      accessibilityRole="summary"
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
          <AppText
            numberOfLines={1}
            translate={false}
            style={[
              styles.name,
              compact && styles.compactName,
              { color: accent, fontFamily: loadedFont },
              settings.template === 'Academic' && styles.centered,
            ]}>
            {name}
          </AppText>
          <AppText
            numberOfLines={1}
            translate={false}
            style={[styles.contact, { fontFamily: loadedFont }, settings.template === 'Academic' && styles.centered]}>
            {contacts.length ? contacts.join(' · ') : t('Add your contact details')}
          </AppText>
        </View>
        {showPhotoAndBirthDate ? (
          <View style={styles.photoSlot}>
            <AppText style={[styles.photoText, { fontFamily: loadedFont }]}>Photo</AppText>
          </View>
        ) : null}
      </View>
      {showPhotoAndBirthDate ? (
        <AppText style={[styles.birthDate, { fontFamily: loadedFont }]}>Date of birth: not provided</AppText>
      ) : null}
      <PreviewSection
        accent={accent}
        compact={compact}
        fontFamily={loadedFont}
        heading="SUMMARY"
        text={summaryLine}
        translate={false}
      />
      <PreviewSection
        accent={accent}
        compact={compact}
        fontFamily={loadedFont}
        heading="EXPERIENCE"
        text={roleLine}
        translate={false}
      />
      <PreviewSection
        accent={accent}
        compact={compact}
        fontFamily={loadedFont}
        heading="EDUCATION"
        text={educationLine}
        translate={false}
      />
      {projectLine ? (
        <PreviewSection
          accent={accent}
          compact={compact}
          fontFamily={loadedFont}
          heading="PROJECTS"
          text={projectLine}
          translate={false}
        />
      ) : null}
      <PreviewSection
        accent={accent}
        compact={compact}
        fontFamily={loadedFont}
        heading="SKILLS"
        text={skillsLine}
        translate={false}
      />
      {showWatermark ? (
        <View pointerEvents="none" style={styles.freeFooter}>
          <Svg width={Spacing.medium} height={Spacing.medium} viewBox="0 0 16 16" accessibilityLabel="CV Builder">
            <Rect x="2" y="1" width="12" height="14" rx="2" fill={Colors.primary} />
            <Path d="M5 4h6M5 7h6" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
            <Circle cx="11" cy="12" r="3" fill={Colors.alertAccent} />
            <Path d="M9.5 12l1 1 2-2" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
          <AppText style={styles.freeFooterText}>{t('Made with CV Builder')}</AppText>
        </View>
      ) : null}
    </View>
  );
}

type PreviewSectionProps = {
  accent: string;
  compact: boolean;
  fontFamily?: string;
  heading: string;
  text: string;
  translate?: boolean;
};

function PreviewSection({ accent, compact, fontFamily, heading, text, translate = true }: PreviewSectionProps) {
  return (
    <View style={[styles.section, compact && styles.compactSection]}>
      <AppText style={[styles.sectionHeading, { color: accent }, fontFamily ? { fontFamily } : null]}>{heading}</AppText>
      <AppText numberOfLines={compact ? 1 : 2} style={[styles.sectionText, fontFamily ? { fontFamily } : null]} translate={translate}>
        {text}
      </AppText>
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
  freeFooter: {
    position: 'absolute',
    bottom: Spacing.medium,
    left: Spacing.medium,
    right: Spacing.medium,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.extraSmall,
  },
  freeFooterText: {
    color: Colors.mutedText,
    fontFamily: Fonts.family.body,
    fontSize: Fonts.size.small,
  },
});
