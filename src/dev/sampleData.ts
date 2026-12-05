import { type Cv, type CvHealthIssue, type CvStyle, type VaultFact } from '@/store/cv-builder';

const initialExportSettings = {
  template: 'Classic' as const,
  paperSize: 'Letter' as const,
  accentColor: 'teal' as const,
  spacing: 'Comfortable' as const,
  blackOnly: false,
  country: 'US' as const,
  exportsUnlocked: false,
  fontId: 'inter',
  atsSafeExport: false,
};

const initialCvStyle: CvStyle = {
  paperSize: initialExportSettings.paperSize,
  accentColor: initialExportSettings.accentColor,
  spacing: initialExportSettings.spacing,
  blackOnly: initialExportSettings.blackOnly,
  country: initialExportSettings.country,
  fontId: initialExportSettings.fontId,
};

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
const nowIso = new Date().toISOString();

export const sampleCvs: Cv[] = [
  {
    id: 'cv-remote-junior-dev',
    ownerId: 'default-user',
    createdAt: daysAgo(0),
    updatedAt: daysAgo(0),
    name: 'Remote junior dev',
    regionId: 'US',
    templateId: 'Classic',
    style: { ...initialCvStyle },
  },
  {
    id: 'cv-masters-application',
    ownerId: 'default-user',
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
    name: 'Masters application',
    regionId: 'Academic',
    templateId: 'Academic',
    style: { ...initialCvStyle, paperSize: 'A4' },
  },
  {
    id: 'cv-internship-uk',
    ownerId: 'default-user',
    createdAt: daysAgo(7),
    updatedAt: daysAgo(7),
    name: 'Internship, UK',
    regionId: 'UK',
    templateId: 'Classic',
    style: { ...initialCvStyle, country: 'UK', paperSize: 'A4' },
  },
];

export const sampleVaultFacts: VaultFact[] = [
  { id: 'fact-1', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'BSc Computer Science', category: 'Education', verified: true },
  { id: 'fact-2', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'University of Bristol', category: 'Education', verified: true },
  { id: 'fact-3', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'First-class honours', category: 'Education', verified: true },
  { id: 'fact-4', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'React and TypeScript', category: 'Skills', verified: true },
  { id: 'fact-5', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'Node.js and Express', category: 'Skills', verified: true },
  { id: 'fact-6', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'PostgreSQL', category: 'Skills', verified: true },
  { id: 'fact-7', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'Built an accessible job board', category: 'Projects', verified: true },
  { id: 'fact-8', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'Cut page load time by 35%', category: 'Experience', verified: true },
  { id: 'fact-9', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'Junior developer internship', category: 'Experience', verified: true },
  { id: 'fact-10', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'Team mentoring', category: 'Experience', verified: false },
  { id: 'fact-11', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'AWS Cloud Practitioner', category: 'Certification', verified: true },
  { id: 'fact-12', ownerId: 'default-user', createdAt: nowIso, updatedAt: nowIso, label: 'Open-source contributor', category: 'Projects', verified: false },
];

export const sampleHealthIssues: CvHealthIssue[] = [
  {
    id: 'gpa-classification',
    title: 'GPA field holds a classification',
    description: 'Move your degree classification to its own field.',
  },
  {
    id: 'missing-result',
    title: 'Add a measurable result to your latest role',
    description: 'A clear outcome helps employers understand your impact.',
  },
];
