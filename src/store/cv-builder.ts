import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createProfileEntryId, emptyProfile, type CvProfile } from '../features/profile/types';

export type CvFormat = 'US' | 'UK' | 'German' | 'Europass' | 'Academic' | 'Technical';

type CvStatus = 'healthy' | 'issues' | 'inProgress';

export type Cv = {
  id: string;
  title: string;
  format: CvFormat;
  editedLabel: string;
  status: CvStatus;
  issueCount?: number;
};

export type VaultFact = {
  id: string;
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

export type ExportSettings = {
  template: 'Classic' | 'Modern' | 'Compact' | 'Academic';
  paperSize: 'A4' | 'Letter';
  accentColor: 'teal' | 'ink' | 'orange' | 'plain';
  spacing: 'Compact' | 'Comfortable';
  blackOnly: boolean;
  country: 'US' | 'UK' | 'German';
  exportsUnlocked: boolean;
};

type CvBuilderState = {
  cvs: Cv[];
  vaultFacts: VaultFact[];
  cvHealthScore: number;
  cvHealthIssues: CvHealthIssue[];
  profile: CvProfile;
  exportSettings: ExportSettings;
  jobFitPosting: string;
  jobFitCvText: string;
  jobFitDecision: JobFitDecision | null;
  coachAnswers: string[];
  saveDataEnabled: boolean;
  addCv: (format: CvFormat) => void;
  updateProfile: (profile: CvProfile) => void;
  updateExportSettings: (settings: Partial<ExportSettings>) => void;
  startJobFit: (posting: string, initialCvText: string) => void;
  saveJobFitCvText: (cvText: string, decision: JobFitDecision) => void;
  addVaultFact: (fact: Omit<VaultFact, 'id' | 'verified'>) => void;
  setVaultFactVerified: (id: string, verified: boolean) => void;
  addCoachAnswer: (answer: string) => void;
  clearCoachAnswers: () => void;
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
};

const initialCvs: Cv[] = [
  {
    id: 'cv-remote-junior-dev',
    title: 'Remote junior dev',
    format: 'US',
    editedLabel: 'Edited today',
    status: 'healthy',
  },
  {
    id: 'cv-masters-application',
    title: 'Masters application',
    format: 'Academic',
    editedLabel: 'Edited 2 days ago',
    status: 'issues',
    issueCount: 3,
  },
  {
    id: 'cv-internship-uk',
    title: 'Internship, UK',
    format: 'UK',
    editedLabel: 'Edited last week',
    status: 'inProgress',
  },
];

const initialVaultFacts: VaultFact[] = [
  { id: 'fact-1', label: 'BSc Computer Science', category: 'Education', verified: true },
  { id: 'fact-2', label: 'University of Bristol', category: 'Education', verified: true },
  { id: 'fact-3', label: 'First-class honours', category: 'Education', verified: true },
  { id: 'fact-4', label: 'React and TypeScript', category: 'Skills', verified: true },
  { id: 'fact-5', label: 'Node.js and Express', category: 'Skills', verified: true },
  { id: 'fact-6', label: 'PostgreSQL', category: 'Skills', verified: true },
  { id: 'fact-7', label: 'Built an accessible job board', category: 'Projects', verified: true },
  { id: 'fact-8', label: 'Cut page load time by 35%', category: 'Experience', verified: true },
  { id: 'fact-9', label: 'Junior developer internship', category: 'Experience', verified: true },
  { id: 'fact-10', label: 'Team mentoring', category: 'Experience', verified: false },
  { id: 'fact-11', label: 'AWS Cloud Practitioner', category: 'Certification', verified: true },
  { id: 'fact-12', label: 'Open-source contributor', category: 'Projects', verified: false },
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
  cvHealthIssues: initialHealthIssues,
  profile: emptyProfile,
  exportSettings: initialExportSettings,
  jobFitPosting: '',
  jobFitCvText: '',
  jobFitDecision: null,
  coachAnswers: [],
  saveDataEnabled: true,
};

const clearedState = {
  ...initialState,
  cvs: [],
  vaultFacts: [],
  cvHealthScore: 0,
  cvHealthIssues: [],
};

export const useCvBuilderStore = create<CvBuilderState>()(
  persist(
    (set) => ({
      ...initialState,
      updateProfile: (profile) => set({ profile }),
      updateExportSettings: (settings) =>
        set((state) => ({ exportSettings: { ...state.exportSettings, ...settings } })),
      startJobFit: (posting, initialCvText) =>
        set((state) => ({
          jobFitPosting: posting,
          jobFitCvText: state.jobFitCvText || initialCvText,
          jobFitDecision: null,
        })),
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
      clearCoachAnswers: () => set({ coachAnswers: [] }),
      setSaveDataEnabled: (saveDataEnabled) => set({ saveDataEnabled }),
      clearAllData: () =>
        set((state) => ({ ...clearedState, saveDataEnabled: state.saveDataEnabled })),
      addCv: (format) => {
        set((state) => ({
          cvs: [
            {
              id: `cv-${Date.now()}`,
              title: `${format} CV`,
              format,
              editedLabel: 'Edited just now',
              status: 'inProgress',
            },
            ...state.cvs,
          ],
        }));
      },
    }),
    {
      name: '@cv-builder/home-data',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) =>
        state.saveDataEnabled
          ? state
          : { ...clearedState, saveDataEnabled: false },
    },
  ),
);
