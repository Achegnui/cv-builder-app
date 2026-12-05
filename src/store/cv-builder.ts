import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createProfileEntryId, emptyProfile, type CvProfile, type ProfileDefaults } from '../features/profile/types';
import { useAuthStore } from './auth';

import type { ExtractedCv } from '../features/import/types';

export type CvFormat = 'US' | 'UK' | 'German' | 'Europass' | 'Academic' | 'Technical';

export type CvStyle = Omit<ExportSettings, 'template' | 'exportsUnlocked'>;

export type Cv = {
  id: string;
  ownerId?: string;
  createdAt?: string;
  updatedAt: string;
  name: string;
  regionId: CvFormat;
  templateId: ExportSettings['template'];
  style: CvStyle;
};

export type VaultFact = {
  id: string;
  ownerId?: string;
  createdAt?: string;
  updatedAt?: string;
  label: string;
  category: string;
  verified: boolean;
};

export type CvHealthIssue = {
  id: string;
  title: string;
  description: string;
};

export type JobFitDecision = {
  factId: string;
  outcome: 'accepted' | 'rejected';
};

export type SavedJob = {
  id?: string;
  ownerId?: string;
  createdAt?: string;
  updatedAt?: string;
  savedAt: string;
  title: string;
  text: string;
};

export type ExportSettings = {
  template: 'Classic' | 'Modern' | 'Compact' | 'Academic';
  paperSize: 'A4' | 'Letter';
  accentColor: 'teal' | 'ink' | 'orange' | 'plain';
  spacing: 'Compact' | 'Comfortable';
  blackOnly: boolean;
  country: 'US' | 'UK' | 'German';
  exportsUnlocked: boolean;
  fontId?: string;
  atsSafeExport?: boolean;
};

type CvBuilderState = {
  cvs: Cv[];
  vaultFacts: VaultFact[];
  cvHealthScore: number;
  cvHealthIssues: CvHealthIssue[];
  profile: CvProfile;
  profileDefaults: ProfileDefaults;
  exportSettings: ExportSettings;
  jobFitPosting: string;
  jobFitCvText: string;
  jobFitDecision: JobFitDecision | null;
  savedJob: SavedJob | null;
  coachAnswers: string[];
  extractedCv: ExtractedCv | null;
  saveDataEnabled: boolean;
  addCv: (format: CvFormat) => void;
  updateCvFormat: (id: string, format: CvFormat) => void;
  updateCvTemplate: (id: string, templateId: ExportSettings['template']) => void;
  updateCvStyle: (id: string, style: Partial<CvStyle>) => void;
  duplicateCv: (id: string) => string | undefined;
  deleteCv: (id: string) => void;
  updateProfile: (profile: CvProfile) => void;
  updateExportSettings: (settings: Partial<ExportSettings>) => void;
  saveProfileDefaults: (defaults: ProfileDefaults) => void;
  startJobFit: (posting: string, initialCvText: string) => void;
  saveSavedJob: (posting: string) => void;
  saveJobFitCvText: (cvText: string, decision: JobFitDecision) => void;
  addVaultFact: (fact: Omit<VaultFact, 'id' | 'verified' | 'ownerId' | 'createdAt' | 'updatedAt'>) => void;
  setVaultFactVerified: (id: string, verified: boolean) => void;
  addCoachAnswer: (answer: string) => void;
  clearCoachAnswers: () => void;
  setExtractedCv: (extractedCv: ExtractedCv | null) => void;
  setSaveDataEnabled: (enabled: boolean) => void;
  clearAllData: () => void;
};

const initialExportSettings: ExportSettings = {
  template: 'Classic',
  paperSize: 'Letter',
  accentColor: 'teal',
  spacing: 'Comfortable',
  blackOnly: false,
  country: 'US',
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

const initialCvs: Cv[] = [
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

const initialVaultFacts: VaultFact[] = [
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

const initialHealthIssues: CvHealthIssue[] = [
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

const initialState = {
  cvs: initialCvs,
  vaultFacts: initialVaultFacts,
  cvHealthScore: 82,
  profileDefaults: { phone: '', location: '', role: '', link: '' },
  cvHealthIssues: initialHealthIssues,
  profile: emptyProfile,
  exportSettings: initialExportSettings,
  jobFitPosting: '',
  jobFitCvText: '',
  jobFitDecision: null,
  savedJob: null,
  coachAnswers: [],
  extractedCv: null,
  saveDataEnabled: true,
};

const clearedState = {
  ...initialState,
  cvs: [],
  vaultFacts: [],
  cvHealthScore: 0,
  cvHealthIssues: [],
  savedJob: null,
};

type PersistedCvBuilderData = Pick<
  CvBuilderState,
  | 'cvs'
  | 'vaultFacts'
  | 'cvHealthScore'
  | 'cvHealthIssues'
  | 'profile'
  | 'exportSettings'
  | 'jobFitPosting'
  | 'jobFitCvText'
  | 'jobFitDecision'
  | 'savedJob'
  | 'coachAnswers'
  | 'extractedCv'
  | 'saveDataEnabled'
>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCvFormat(value: unknown): value is CvFormat {
  return (
    value === 'US' ||
    value === 'UK' ||
    value === 'German' ||
    value === 'Europass' ||
    value === 'Academic' ||
    value === 'Technical'
  );
}

function isTemplate(value: unknown): value is ExportSettings['template'] {
  return value === 'Classic' || value === 'Modern' || value === 'Compact' || value === 'Academic';
}

function isCvStyle(value: unknown): value is CvStyle {
  return (
    isRecord(value) &&
    (value.paperSize === 'A4' || value.paperSize === 'Letter') &&
    (value.accentColor === 'teal' ||
      value.accentColor === 'ink' ||
      value.accentColor === 'orange' ||
      value.accentColor === 'plain') &&
    (value.spacing === 'Compact' || value.spacing === 'Comfortable') &&
    typeof value.blackOnly === 'boolean' &&
    (value.country === 'US' || value.country === 'UK' || value.country === 'German') &&
    typeof (value as any).fontId === 'string'
  );
}

function getCvStyleForFormat(format: CvFormat, fallback: CvStyle): CvStyle {
  return {
    ...fallback,
    country:
      format === 'US' || format === 'UK' || format === 'German' ? format : fallback.country,
    paperSize: format === 'US' ? 'Letter' : 'A4',
  };
}

function getUpdatedAt(previousUpdatedAt?: string): string {
  const now = Date.now();
  const previous = previousUpdatedAt ? Date.parse(previousUpdatedAt) : Number.NaN;
  return new Date(Number.isFinite(previous) ? Math.max(now, previous + 1) : now).toISOString();
}

function isExportSettings(value: unknown): value is ExportSettings {
  return (
    isRecord(value) &&
    isTemplate(value.template) &&
    (value.paperSize === 'A4' || value.paperSize === 'Letter') &&
    (value.accentColor === 'teal' ||
      value.accentColor === 'ink' ||
      value.accentColor === 'orange' ||
      value.accentColor === 'plain') &&
    (value.spacing === 'Compact' || value.spacing === 'Comfortable') &&
    typeof value.blackOnly === 'boolean' &&
    (value.country === 'US' || value.country === 'UK' || value.country === 'German') &&
    typeof value.exportsUnlocked === 'boolean' &&
    typeof (value as any).fontId === 'string' &&
    typeof (value as any).atsSafeExport === 'boolean'
  );
}

function isPersistedData(value: unknown): value is PersistedCvBuilderData {
  return (
    isRecord(value) &&
    Array.isArray(value.cvs) &&
    Array.isArray(value.vaultFacts) &&
    typeof value.cvHealthScore === 'number' &&
    Array.isArray(value.cvHealthIssues) &&
    isRecord(value.profile) &&
    isRecord(value.exportSettings) &&
    typeof value.jobFitPosting === 'string' &&
    typeof value.jobFitCvText === 'string' &&
    (value.jobFitDecision === null || isRecord(value.jobFitDecision)) &&
    (value.savedJob === null ||
      (isRecord(value.savedJob) &&
        typeof (value.savedJob as any).title === 'string' &&
        typeof (value.savedJob as any).text === 'string' &&
        typeof (value.savedJob as any).savedAt === 'string')) &&
    Array.isArray(value.coachAnswers) &&
    value.coachAnswers.every((answer) => typeof answer === 'string') &&
    (value.extractedCv === null || isRecord(value.extractedCv)) &&
    typeof value.saveDataEnabled === 'boolean'
  );
}

function normalizeCv(value: unknown, settings: ExportSettings): Cv | null {
  if (!isRecord(value) || typeof value.id !== 'string') {
    return null;
  }

  const currentUserId = useAuthStore.getState().user?.id ?? 'default-user';
  const ownerId = typeof value.ownerId === 'string' && value.ownerId.trim() ? value.ownerId : currentUserId;
  const regionId = isCvFormat(value.regionId)
    ? value.regionId
    : isCvFormat(value.format)
      ? value.format
      : 'US';
  const name =
    typeof value.name === 'string'
      ? value.name
      : typeof value.title === 'string'
        ? value.title
        : `${regionId} CV`;
  const style = isCvStyle(value.style)
    ? value.style
    : value.format || value.title
      ? { ...initialCvStyle, ...settings }
      : { ...initialCvStyle };
  const updatedAt =
    typeof value.updatedAt === 'string' && !Number.isNaN(Date.parse(value.updatedAt))
      ? value.updatedAt
      : new Date().toISOString();
  const createdAt =
    typeof value.createdAt === 'string' && !Number.isNaN(Date.parse(value.createdAt))
      ? value.createdAt
      : updatedAt;

  return {
    id: value.id,
    ownerId,
    createdAt,
    updatedAt,
    name,
    regionId,
    templateId: isTemplate(value.templateId) ? value.templateId : settings.template,
    style: {
      paperSize: style.paperSize,
      accentColor: style.accentColor,
      spacing: style.spacing,
      blackOnly: style.blackOnly,
      country: style.country,
      fontId: style.fontId || settings.fontId || 'inter',
      atsSafeExport: style.atsSafeExport ?? settings.atsSafeExport ?? false,
    },
  };
}

export function getCvExportSettings(cv: Cv, fallback: ExportSettings): ExportSettings {
  return {
    ...fallback,
    ...cv.style,
    template: cv.templateId,
    fontId: cv.style.fontId || fallback.fontId || 'inter',
    atsSafeExport: cv.style.atsSafeExport ?? fallback.atsSafeExport ?? false,
  };
}

export const useCvBuilderStore = create<CvBuilderState>()(
  persist(
    (set) => ({
      ...initialState,
      updateProfile: (profile) =>
        set((state) => ({
          profile,
          cvs: state.cvs.map((cv) => ({ ...cv, updatedAt: getUpdatedAt(cv.updatedAt) })),
        })),
      saveProfileDefaults: (defaults) =>
        set((state) => ({
          profileDefaults: defaults,
          profile: {
            ...state.profile,
            personal: {
              ...state.profile.personal,
              phone: defaults.phone,
              location: defaults.location,
              role: defaults.role,
              link: defaults.link,
            },
          },
        })),
      updateCvFormat: (id, format) =>
        set((state) => ({
          cvs: state.cvs.map((cv) =>
            cv.id === id
              ? {
                  ...cv,
                  regionId: format,
                  style: getCvStyleForFormat(format, cv.style),
                  updatedAt: getUpdatedAt(cv.updatedAt),
                }
              : cv,
          ),
        })),
      updateCvTemplate: (id, templateId) =>
        set((state) => ({
          cvs: state.cvs.map((cv) =>
            cv.id === id ? { ...cv, templateId, updatedAt: getUpdatedAt(cv.updatedAt) } : cv,
          ),
        })),
      updateCvStyle: (id, style) =>
        set((state) => ({
          cvs: state.cvs.map((cv) =>
            cv.id === id
              ? { ...cv, style: { ...cv.style, ...style }, updatedAt: getUpdatedAt(cv.updatedAt) }
              : cv,
          ),
        })),
      duplicateCv: (id) => {
        const source = useCvBuilderStore.getState().cvs.find((cv) => cv.id === id);
        if (!source) {
          return undefined;
        }

        const duplicateId = createProfileEntryId();
        set((state) => ({
          cvs: [
            {
              ...source,
              id: duplicateId,
              name: `Copy of ${source.name}`,
              style: { ...source.style },
              updatedAt: getUpdatedAt(source.updatedAt),
            },
            ...state.cvs,
          ],
        }));
        return duplicateId;
      },
      deleteCv: (id) => set((state) => ({ cvs: state.cvs.filter((cv) => cv.id !== id) })),
      updateExportSettings: (settings) =>
        set((state) => ({ exportSettings: { ...state.exportSettings, ...settings } })),
      saveSavedJob: (posting) => {
        const trimmed = posting.trim();
        const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
        const title = (lines[0] || 'Job posting').slice(0, 60);
        set({
          jobFitPosting: trimmed,
          savedJob: {
            title,
            text: trimmed,
            savedAt: new Date().toISOString(),
          },
        });
      },
      startJobFit: (posting, initialCvText) => {
        const trimmed = posting.trim();
        const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
        const title = (lines[0] || 'Job posting').slice(0, 60);
        set((state) => ({
          jobFitPosting: trimmed,
          savedJob: {
            title,
            text: trimmed,
            savedAt: new Date().toISOString(),
          },
          jobFitCvText: state.jobFitCvText || initialCvText,
          jobFitDecision: null,
        }));
      },
      saveJobFitCvText: (jobFitCvText, jobFitDecision) =>
        set({ jobFitCvText, jobFitDecision }),
      addVaultFact: (fact) =>
        set((state) => ({
          vaultFacts: [...state.vaultFacts, { ...fact, id: createProfileEntryId(), verified: false }],
        })),
      setVaultFactVerified: (id, verified) =>
        set((state) => ({
          vaultFacts: state.vaultFacts.map((currentFact) =>
            currentFact.id === id ? { ...currentFact, verified } : currentFact,
          ),
        })),
      addCoachAnswer: (answer) =>
        set((state) => ({ coachAnswers: [...state.coachAnswers, answer] })),
      addCv: (format) => {
        set((state) => ({
          profile: {
            ...state.profile,
            personal: {
              ...state.profile.personal,
              phone: state.profile.personal.phone || state.profileDefaults.phone,
              location: state.profile.personal.location || state.profileDefaults.location,
              role: state.profile.personal.role || state.profileDefaults.role,
              link: state.profile.personal.link || state.profileDefaults.link,
            },
          },
          cvs: [
            {
              id: createProfileEntryId(),
              name: `${format} CV`,
              regionId: format,
              templateId: state.exportSettings.template,
              style: getCvStyleForFormat(format, {
                paperSize: state.exportSettings.paperSize,
                accentColor: state.exportSettings.accentColor,
                spacing: state.exportSettings.spacing,
                blackOnly: state.exportSettings.blackOnly,
                country: state.exportSettings.country,
              }),
              updatedAt: getUpdatedAt(),
            },
            ...state.cvs,
          ],
        }));
      },
      clearCoachAnswers: () => set({ coachAnswers: [] }),
      setExtractedCv: (extractedCv) => set({ extractedCv }),
      setSaveDataEnabled: (saveDataEnabled) => set({ saveDataEnabled }),
      clearAllData: () =>
        set((state) => ({ ...clearedState, saveDataEnabled: state.saveDataEnabled })),
    }),
    {
      name: '@cv-builder/home-data',
      storage: createJSONStorage(() => AsyncStorage),
      version: 3,
      migrate: (persistedState: any, version: number) => {
        const now = new Date().toISOString();
        const currentUserId = useAuthStore.getState().user?.id ?? 'default-user';

        if (persistedState) {
          if (version < 2 && persistedState.profile && persistedState.profile.education) {
            const edu = persistedState.profile.education;
            if (!Array.isArray(edu)) {
              persistedState.profile.education = [
                {
                  id: createProfileEntryId(),
                  createdAt: now,
                  updatedAt: now,
                  degree: edu.degree || '',
                  school: edu.school || '',
                  field: '',
                  classification: edu.classification || '',
                  gpa: edu.gpa || '',
                  startYear: '',
                  endYear: '',
                  notes: '',
                },
              ];
            }
          }

          if (persistedState.profile) {
            if (!persistedState.profile.id) persistedState.profile.id = createProfileEntryId();
            if (!persistedState.profile.ownerId) persistedState.profile.ownerId = currentUserId;
            if (!persistedState.profile.createdAt) persistedState.profile.createdAt = now;
            if (!persistedState.profile.updatedAt) persistedState.profile.updatedAt = now;

            if (Array.isArray(persistedState.profile.experience)) {
              persistedState.profile.experience = persistedState.profile.experience.map((role: any) => ({
                ...role,
                id: role.id || createProfileEntryId(),
                createdAt: role.createdAt || now,
                updatedAt: role.updatedAt || now,
              }));
            }
            if (Array.isArray(persistedState.profile.education)) {
              persistedState.profile.education = persistedState.profile.education.map((edu: any) => ({
                ...edu,
                id: edu.id || createProfileEntryId(),
                createdAt: edu.createdAt || now,
                updatedAt: edu.updatedAt || now,
              }));
            }
            if (Array.isArray(persistedState.profile.projects)) {
              persistedState.profile.projects = persistedState.profile.projects.map((proj: any) => ({
                ...proj,
                id: proj.id || createProfileEntryId(),
                createdAt: proj.createdAt || now,
                updatedAt: proj.updatedAt || now,
              }));
            }
          }

          if (Array.isArray(persistedState.cvs)) {
            persistedState.cvs = persistedState.cvs.map((cv: any) => ({
              ...cv,
              id: cv.id || createProfileEntryId(),
              ownerId: cv.ownerId || currentUserId,
              createdAt: cv.createdAt || cv.updatedAt || now,
              updatedAt: cv.updatedAt || now,
            }));
          }

          if (Array.isArray(persistedState.vaultFacts)) {
            persistedState.vaultFacts = persistedState.vaultFacts.map((fact: any) => ({
              ...fact,
              id: fact.id || createProfileEntryId(),
              ownerId: fact.ownerId || currentUserId,
              createdAt: fact.createdAt || now,
              updatedAt: fact.updatedAt || now,
            }));
          }

          if (persistedState.savedJob && isRecord(persistedState.savedJob)) {
            persistedState.savedJob = {
              ...persistedState.savedJob,
              id: persistedState.savedJob.id || createProfileEntryId(),
              ownerId: persistedState.savedJob.ownerId || currentUserId,
              createdAt: persistedState.savedJob.createdAt || persistedState.savedJob.savedAt || now,
              updatedAt: persistedState.savedJob.updatedAt || now,
              savedAt: persistedState.savedJob.savedAt || now,
            };
          }
        }
        return persistedState;
      },
      merge: (persistedState, currentState) => {
        if (!isPersistedData(persistedState)) {
          return currentState;
        }

        const settings = isExportSettings(persistedState.exportSettings)
          ? persistedState.exportSettings
          : currentState.exportSettings;

        return {
          ...currentState,
          ...persistedState,
          extractedCv: null,
          exportSettings: settings,
          cvs: persistedState.cvs
            .map((cv) => normalizeCv(cv, settings))
            .filter((cv): cv is Cv => cv !== null),
        };
      },
      partialize: (state) =>
        state.saveDataEnabled
          ? { ...state, extractedCv: null }
          : { ...clearedState, extractedCv: null, saveDataEnabled: false },
    },
  ),
);
