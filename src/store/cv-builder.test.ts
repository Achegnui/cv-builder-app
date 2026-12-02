import { describe, expect, it, vi } from 'vitest';

import { useCvBuilderStore } from './cv-builder';

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async () => null,
    setItem: async () => undefined,
    removeItem: async () => undefined,
  },
}));

describe('clearAllData', () => {
  it('clears personal data and keeps the data-saving preference', () => {
    const state = useCvBuilderStore.getState();
    useCvBuilderStore.setState({
      cvs: [{ id: 'private-cv', title: 'Private CV', format: 'US', editedLabel: 'Now', status: 'healthy' }],
      vaultFacts: [{ id: 'private-fact', label: 'Private fact', category: 'Experience', verified: true }],
      cvHealthScore: 100,
      cvHealthIssues: [{ id: 'private-issue', title: 'Private issue', description: 'Private detail' }],
      profile: {
        ...state.profile,
        personal: { ...state.profile.personal, fullName: 'Private User' },
        summary: 'Private summary',
      },
      exportSettings: { ...state.exportSettings, exportsUnlocked: true },
      jobFitPosting: 'Private job posting',
      jobFitCvText: 'Private CV text',
      jobFitDecision: { factId: 'private-fact', outcome: 'accepted' },
      coachAnswers: ['Private interview answer'],
      saveDataEnabled: false,
    });

    useCvBuilderStore.getState().clearAllData();

    const cleared = useCvBuilderStore.getState();
    expect(cleared.cvs).toEqual([]);
    expect(cleared.vaultFacts).toEqual([]);
    expect(cleared.cvHealthScore).toBe(0);
    expect(cleared.cvHealthIssues).toEqual([]);
    expect(cleared.profile.personal.fullName).toBe('');
    expect(cleared.profile.summary).toBe('');
    expect(cleared.exportSettings.exportsUnlocked).toBe(false);
    expect(cleared.jobFitPosting).toBe('');
    expect(cleared.jobFitCvText).toBe('');
    expect(cleared.jobFitDecision).toBeNull();
    expect(cleared.coachAnswers).toEqual([]);
    expect(cleared.saveDataEnabled).toBe(false);
  });
});
