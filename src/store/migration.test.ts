import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({
  Platform: { OS: 'web' },
}));

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async () => JSON.stringify({
      state: {
        cvs: [],
        vaultFacts: [],
        cvHealthScore: 0,
        cvHealthIssues: [],
        profile: {
          personal: { fullName: 'Old User', phone: '', location: '', role: '', email: '', link: '' },
          education: { degree: 'Old Degree', school: 'Old School', classification: 'First', gpa: '3.8' },
          experience: [],
          projects: [],
          skills: { frontend: [], backend: [], tools: [] },
          summary: '',
        },
        exportSettings: {
          template: 'Classic',
          accentColor: 'teal',
          paperSize: 'Letter',
          spacing: 'Comfortable',
          blackOnly: false,
          country: 'US',
          exportsUnlocked: false,
          atsSafeExport: false,
        },
        jobFitPosting: '',
        jobFitCvText: '',
        jobFitDecision: null,
        jobs: [],
        activeJobId: null,
        coachAnswers: [],
        extractedCv: null,
        saveDataEnabled: true,
        savedJob: { id: 'job-1', title: 'Old Saved Job', text: 'React Native' },
      },
      version: 1,
    }),
    setItem: async () => undefined,
    removeItem: async () => undefined,
  },
}));

import { useCvBuilderStore } from './cv-builder';

describe('store migration (old shape in, new shape out)', () => {
  it('migrates old shape data to new shape on rehydration', async () => {
    await useCvBuilderStore.persist.rehydrate();
    const state = useCvBuilderStore.getState();

    expect(Array.isArray(state.profile.education)).toBe(true);
    expect(state.profile.education[0].degree).toBe('Old Degree');
    expect(state.profile.education[0].classification).toBe('First');

    expect(state.jobs).toHaveLength(1);
    expect(state.jobs[0].title).toBe('Old Saved Job');
    expect(state.activeJobId).toBe('job-1');
  });
});

