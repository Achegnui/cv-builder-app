import type { CvProfile } from '../profile/types';
import type { CvContent, ExportSettings } from '../../store/cv-builder';
import { applyCvContent } from '../cv/content';
import { translateText, type Language } from '../../localization/messages';
import { Colors } from '../../theme/colors';
import { Spacing } from '../../theme/spacing';
import { Fonts } from '../../theme/typography';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import { fontLibrary } from '../../theme/fonts';

const fontBase64Cache = new Map<string, string>();
const failedFonts = new Set<string>();

export async function preloadFontBase64(fontId: string): Promise<string | null> {
  if (fontBase64Cache.has(fontId)) {
    return fontBase64Cache.get(fontId)!;
  }
  if (failedFonts.has(fontId)) {
    return null;
  }
  const fontDef = fontLibrary.find((f) => f.id === fontId);
  if (!fontDef) {
    failedFonts.add(fontId);
    return null;
  }
  try {
    const asset = Asset.fromModule(fontDef.asset);
    if (!asset.localUri) {
      await asset.downloadAsync();
    }
    const uri = asset.localUri || asset.uri;
    if (!uri) {
      throw new Error('No URI');
    }
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    fontBase64Cache.set(fontId, base64);
    return base64;
  } catch (err) {
    console.error(`Failed to load font base64 for ${fontId}:`, err);
    failedFonts.add(fontId);
    return null;
  }
}

export function hasFontLoadFailed(fontId: string): boolean {
  return failedFonts.has(fontId);
}

const accentColors: Record<ExportSettings['accentColor'], string> = {
  teal: Colors.primary,
  ink: Colors.ink,
  orange: Colors.alertAccent,
  plain: Colors.ink,
};

const htmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character] ?? character);
}

export function createCvPdfHtml(
  profile: CvProfile,
  settings: ExportSettings,
  language: Language,
  content?: CvContent,
): string {
  const filteredProfile = applyCvContent(profile, content);
  const t = (message: string) => escapeHtml(translateText(message, language));
  const text = (value: string) => escapeHtml(value);
  const accent = settings.blackOnly ? Colors.ink : accentColors[settings.accentColor];
  const contactDetails = [
    filteredProfile.personal.email,
    filteredProfile.personal.phone,
    filteredProfile.personal.location,
    filteredProfile.personal.link,
  ].filter(Boolean);
  const savedName = filteredProfile.personal.fullName.trim();
  const fullName = savedName ? text(savedName) : t('Your name');
  const summary = filteredProfile.summary.trim();
  const skills = Object.values(filteredProfile.skills).flat();
  const moreSections = [
    { title: 'Certifications', values: filteredProfile.more.certifications },
    { title: 'Awards', values: filteredProfile.more.awards },
    { title: 'Languages', values: filteredProfile.more.languages },
    { title: 'Publications', values: filteredProfile.more.publications },
    { title: 'Grants', values: filteredProfile.more.grants },
  ]
    .filter((section) => section.values.length > 0)
    .map(
      (section) => `
        <section>
          <h2>${t(section.title)}</h2>
          <ul>${section.values.map((value) => `<li>${text(value)}</li>`).join('')}</ul>
        </section>`,
    )
    .join('');
  const experience = filteredProfile.experience
    .map((role) => {
      const dateRange = [
        text(role.start),
        role.end === 'Present' ? t('Present') : text(role.end),
      ]
        .filter(Boolean)
        .join(' – ');
      return `
        <article>
          <div class="entry-heading">
            <h3>${text(role.title)}</h3>
            <span>${dateRange}</span>
          </div>
          <p class="secondary">${text(role.company)}</p>
          ${role.result ? `<p>${text(role.result)}</p>` : ''}
        </article>`;
    })
    .join('');
  const education = filteredProfile.education.length
    ? `
      <section>
        <h2>${t('Education')}</h2>
        ${filteredProfile.education
          .map((edu) => {
            const dateRange = [text(edu.startYear), edu.endYear === 'Present' ? t('Present') : text(edu.endYear)]
              .filter(Boolean)
              .join(' – ');
            return `
              <article>
                <div class="entry-heading">
                  <h3>${text(edu.degree)}</h3>
                  ${dateRange ? `<span>${dateRange}</span>` : ''}
                </div>
                <p class="secondary">${text(edu.school)}${edu.field ? ` · ${text(edu.field)}` : ''}</p>
                ${edu.classification ? `<p>${text(edu.classification)}</p>` : ''}
                ${edu.gpa ? `<p>${t('GPA')}: ${text(edu.gpa)}</p>` : ''}
                ${edu.notes ? `<p>${text(edu.notes)}</p>` : ''}
              </article>`;
          })
          .join('')}
      </section>`
    : '';
  const projectContent = filteredProfile.projects
    .map(
      (project) => `
        <article>
          <h3>${text(project.title)}</h3>
          ${project.stack ? `<p class="secondary">${text(project.stack)}</p>` : ''}
          ${project.link ? `<p>${text(project.link)}</p>` : ''}
          ${project.result ? `<p>${text(project.result)}</p>` : ''}
        </article>`,
    )
    .join('');
  const experienceSection = experience
    ? `<section><h2>${t('Experience')}</h2>${experience}</section>`
    : '';
  const skillsSection = skills.length
    ? `<section><h2>${t('Skills')}</h2><ul>${skills.map((skill) => `<li>${text(skill)}</li>`).join('')}</ul></section>`
    : '';
  const projectsSection = projectContent
    ? `<section><h2>${t('Projects')}</h2>${projectContent}</section>`
    : '';
  const showFreeFooter = !settings.exportsUnlocked;
  const languageCode = language === 'Français' ? 'fr' : 'en';
  const paperSize = settings.paperSize === 'A4' ? 'A4' : 'Letter';
  const nameFontSize = Fonts.size.screenTitle;
  const bodyFontSize = Fonts.size.body;
  const sectionFontSize = Fonts.size.sectionTitle;
  const sectionGap = Spacing.sectionGap;
  const contentGap = settings.spacing === 'Compact' ? Spacing.small : sectionGap;
  const pagePadding = Spacing.large;
  const templateClass = settings.template.toLowerCase();
  const spacingClass = settings.spacing.toLowerCase();
  const fontId = settings.fontId || 'inter';
  let activeFontId = fontId;
  let base64 = fontBase64Cache.get(fontId);
  if (!base64 && !failedFonts.has(fontId)) {
    void preloadFontBase64(fontId);
  }
  if (!base64 && failedFonts.has(fontId)) {
    activeFontId = 'inter';
    base64 = fontBase64Cache.get('inter');
    if (!base64 && !failedFonts.has('inter')) {
      void preloadFontBase64('inter');
    }
  }
  const fontDef = fontLibrary.find((f) => f.id === activeFontId) || fontLibrary[0];
  const pdfFontFamily = `'${fontDef.name}', Arial, sans-serif`;
  let fontFaceCss = '';
  if (base64) {
    fontFaceCss = `
      @font-face {
        font-family: '${fontDef.name}';
        src: url(data:font/ttf;base64,${base64}) format('truetype');
      }
    `;
  }
  const showGermanDetails = settings.country === 'German';
  const countryNote = showGermanDetails
    ? `<p class="secondary">${t('Photo and date of birth are shown in this preview. Include personal details only when appropriate for the role.')}</p>`
    : '';

  return `<!doctype html>
<html lang="${languageCode}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${fullName}</title>
    <style>
      ${fontFaceCss}
      @page { size: ${paperSize}; margin: ${pagePadding}px; margin-bottom: ${Spacing.extraLarge}px; }
      * { box-sizing: border-box; }
      body {
        color: ${Colors.ink};
        font-family: ${pdfFontFamily};
        font-size: ${bodyFontSize}px;
        line-height: 1.45;
        margin: 0;
        padding-bottom: ${Spacing.extraLarge}px;
      }
      header { border-bottom: 2px solid ${accent}; margin-bottom: ${sectionGap}px; padding-bottom: ${sectionGap / 2}px; }
      h1 { color: ${accent}; font-family: '${Fonts.family.heading}', Arial, sans-serif; font-size: ${nameFontSize}px; margin: 0 0 4px; }
      h2 { border-bottom: 1px solid ${accent}; color: ${accent}; font-size: ${sectionFontSize}px; margin: ${contentGap}px 0 8px; padding-bottom: 3px; text-transform: uppercase; break-after: avoid; page-break-after: avoid; }
      h3 { font-size: ${bodyFontSize}px; margin: 8px 0 2px; }
      p { margin: 3px 0 6px; overflow-wrap: anywhere; }
      ul { margin: 4px 0; padding-left: ${sectionGap}px; }
      li { margin: 2px 0; }
      .contact, .secondary, .entry-heading span { color: ${Colors.mutedText}; }
      .entry-heading { align-items: baseline; display: flex; flex-wrap: wrap; gap: 4px ${sectionGap / 2}px; justify-content: space-between; }
      article, section { margin: 0 0 8px; page-break-inside: avoid; break-inside: avoid; }
      .template-modern header { border-bottom: 0; border-left: 3px solid ${accent}; padding-left: ${Spacing.medium}px; }
      .template-compact h2 { margin-top: ${Spacing.small}px; }
      .template-academic header { text-align: center; }
      .template-academic h2 { text-transform: none; }
      .spacing-compact article { margin-bottom: ${Spacing.small}px; }
      .free-footer {
        align-items: center;
        bottom: 0;
        display: flex;
        height: ${Spacing.large}px;
        justify-content: center;
        left: 0;
        position: fixed;
        right: 0;
        z-index: 10;
      }
      .free-footer-label {
        color: ${Colors.mutedText};
        font-family: '${Fonts.family.body}', Arial, sans-serif;
        font-size: ${Fonts.size.small}px;
        margin-left: ${Spacing.extraSmall}px;
      }
    </style>
  </head>
  <body class="template-${templateClass} spacing-${spacingClass}">
    <header>
      <h1>${fullName}</h1>
      ${contactDetails.length ? `<p class="contact">${contactDetails.map(text).join(' · ')}</p>` : ''}
    </header>
    ${countryNote}
    ${summary ? `<section><h2>${t('Summary')}</h2><p>${text(summary)}</p></section>` : ''}
    ${experienceSection}
    ${education}
    ${skillsSection}
    ${projectsSection}
    ${moreSections}
    ${showFreeFooter ? `
      <div class="free-footer">
        <svg width="${Spacing.medium}px" height="${Spacing.medium}px" viewBox="0 0 16 16" role="img" aria-label="CV Builder">
          <rect x="2" y="1" width="12" height="14" rx="2" fill="${Colors.primary}" />
          <path d="M5 4h6M5 7h6" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" />
          <circle cx="11" cy="12" r="3" fill="${Colors.alertAccent}" />
          <path d="M9.5 12l1 1 2-2" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span class="free-footer-label">${t('Made with CV Builder')}</span>
      </div>` : ''}
  </body>
</html>`;
}
