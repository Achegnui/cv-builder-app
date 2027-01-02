import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';

import { applyCvContent } from '../cv/content';
import type { CvProfile } from '../profile/types';
import type { CvContent, ExportSettings } from '../../store/cv-builder';
import { translateText, type Language } from '../../localization/messages';

const atsFont = 'Arial';
const bodySize = 22;

function textRun(text: string, options?: { bold?: boolean; size?: number }): TextRun {
  return new TextRun({
    text,
    bold: options?.bold,
    font: atsFont,
    size: options?.size ?? bodySize,
  });
}

function heading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [textRun(text, { bold: true, size: 24 })],
  });
}

function body(text: string): Paragraph {
  return new Paragraph({
    children: [textRun(text)],
  });
}

export function createCvWordDocument(
  profile: CvProfile,
  settings: ExportSettings,
  language: Language,
  content?: CvContent,
): Document {
  const filteredProfile = applyCvContent(profile, content);
  const t = (message: string) => translateText(message, language);
  const children: Paragraph[] = [];
  const name = filteredProfile.personal.fullName.trim() || t('Your name');
  const contacts = [
    filteredProfile.personal.email,
    filteredProfile.personal.phone,
    filteredProfile.personal.location,
    filteredProfile.personal.link,
  ].filter(Boolean);

  children.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      children: [textRun(name, { bold: true, size: 32 })],
    }),
  );
  if (contacts.length) {
    children.push(body(contacts.join(' | ')));
  }

  if (settings.country === 'German') {
    children.push(body(t('Photo and date of birth are shown in this preview. Include personal details only when appropriate for the role.')));
  }

  if (filteredProfile.summary.trim()) {
    children.push(heading(t('Summary')));
    children.push(body(filteredProfile.summary.trim()));
  }

  if (filteredProfile.experience.length) {
    children.push(heading(t('Experience')));
    filteredProfile.experience.forEach((role) => {
      const dateRange = [role.start, role.end === 'Present' ? t('Present') : role.end].filter(Boolean).join(' – ');
      children.push(new Paragraph({
        children: [
          textRun(role.title, { bold: true }),
          textRun(role.company ? ` - ${role.company}` : ''),
          ...(dateRange ? [textRun(` | ${dateRange}`)] : []),
        ],
      }));
      if (role.result) {
        children.push(body(role.result));
      }
    });
  }

  if (filteredProfile.education.length) {
    children.push(heading(t('Education')));
    filteredProfile.education.forEach((education) => {
      const dateRange = [education.startYear, education.endYear === 'Present' ? t('Present') : education.endYear].filter(Boolean).join(' – ');
      const degree = [education.degree, education.field].filter(Boolean).join(' - ');
      children.push(new Paragraph({
        children: [
          textRun(degree, { bold: true }),
          textRun(education.school ? ` - ${education.school}` : ''),
          ...(dateRange ? [textRun(` | ${dateRange}`)] : []),
        ],
      }));
      if (education.classification) children.push(body(education.classification));
      if (education.gpa) children.push(body(`${t('GPA')}: ${education.gpa}`));
      if (education.notes) children.push(body(education.notes));
    });
  }

  const skills = Object.values(filteredProfile.skills).flat();
  if (skills.length) {
    children.push(heading(t('Skills')));
    children.push(body(skills.join(' | ')));
  }

  if (filteredProfile.projects.length) {
    children.push(heading(t('Projects')));
    filteredProfile.projects.forEach((project) => {
      children.push(new Paragraph({
        children: [
          textRun(project.title, { bold: true }),
          textRun(project.stack ? ` - ${project.stack}` : ''),
        ],
      }));
      if (project.link) children.push(body(project.link));
      if (project.result) children.push(body(project.result));
    });
  }

  const moreSections = [
    { title: 'Certifications', values: filteredProfile.more.certifications },
    { title: 'Awards', values: filteredProfile.more.awards },
    { title: 'Languages', values: filteredProfile.more.languages },
    { title: 'Publications', values: filteredProfile.more.publications },
    { title: 'Grants', values: filteredProfile.more.grants },
  ];
  moreSections.forEach((section) => {
    if (!section.values.length) return;
    children.push(heading(t(section.title)));
    section.values.forEach((value) => children.push(body(value)));
  });

  return new Document({
    sections: [{
      properties: {},
      children,
    }],
  });
}

export async function createCvWordBase64(
  profile: CvProfile,
  settings: ExportSettings,
  language: Language,
  content?: CvContent,
): Promise<string> {
  const document = createCvWordDocument(profile, settings, language, content);
  const arrayBuffer = await Packer.toArrayBuffer(document);
  const bytes = new Uint8Array(arrayBuffer);
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let output = '';
  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index];
    const second = bytes[index + 1];
    const third = bytes[index + 2];
    output += alphabet[first >> 2];
    output += alphabet[((first & 3) << 4) | ((second ?? 0) >> 4)];
    output += second === undefined ? '=' : alphabet[((second & 15) << 2) | ((third ?? 0) >> 6)];
    output += third === undefined ? '=' : alphabet[third & 63];
  }
  return output;
}
