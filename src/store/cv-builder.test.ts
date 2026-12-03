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
      cvs: [
        {
          id: 'private-cv',
          name: 'Private CV',
          regionId: 'US',
          templateId: 'Classic',
          style: {
            paperSize: 'Letter',
            accentColor: 'teal',
            spacing: 'Comfortable',
            blackOnly: false,
            country: 'US',
          },
          updatedAt: '2026-01-01T12:00:00.000Z',
        },
      ],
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

describe('CV editing', () => {
  it('creates CVs with their own format, template, style, and updated time', () => {
    useCvBuilderStore.getState().addCv('Technical');

    const cv = useCvBuilderStore.getState().cvs[0];
    expect(cv).toMatchObject({
      name: 'Technical CV',
      regionId: 'Technical',
      templateId: 'Classic',
      style: {
        paperSize: 'A4',
        accentColor: 'teal',
        spacing: 'Comfortable',
        blackOnly: false,
        country: 'US',
      },
    });
    expect(Number.isNaN(Date.parse(cv.updatedAt))).toBe(false);
  });

  it('updates every CV timestamp when shared profile information changes', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-01-03T12:00:00.000Z'));
      useCvBuilderStore.setState({
        cvs: [
          {
            id: 'one',
            name: 'First CV',
            regionId: 'US',
            templateId: 'Classic',
            style: {
              paperSize: 'Letter',
              accentColor: 'teal',
              spacing: 'Comfortable',
              blackOnly: false,
              country: 'US',
            },
            updatedAt: '2026-01-01T12:00:00.000Z',
          },
          {
            id: 'two',
            name: 'Second CV',
            regionId: 'UK',
            templateId: 'Modern',
            style: {
              paperSize: 'A4',
              accentColor: 'ink',
              spacing: 'Compact',
              blackOnly: true,
              country: 'UK',
            },
            updatedAt: '2026-01-02T12:00:00.000Z',
          },
        ],
      });

      useCvBuilderStore.getState().updateProfile(useCvBuilderStore.getState().profile);

      expect(useCvBuilderStore.getState().cvs.map((cv) => cv.updatedAt)).toEqual([
        '2026-01-03T12:00:00.000Z',
        '2026-01-03T12:00:00.000Z',
      ]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('duplicates a CV with independent settings and deletes only the selected CV', () => {
    useCvBuilderStore.setState({
      cvs: [
        {
          id: 'original',
          name: 'Original CV',
          regionId: 'Academic',
          templateId: 'Academic',
          style: {
            paperSize: 'A4',
            accentColor: 'ink',
            spacing: 'Compact',
            blackOnly: true,
            country: 'German',
          },
          updatedAt: '2026-01-01T12:00:00.000Z',
        },
      ],
    });

    const duplicateId = useCvBuilderStore.getState().duplicateCv('original');
    expect(duplicateId).toBeTruthy();
    const [duplicate, original] = useCvBuilderStore.getState().cvs;
    expect(duplicate).toMatchObject({
      name: 'Copy of Original CV',
      regionId: 'Academic',
      templateId: 'Academic',
    });
    expect(duplicate.id).not.toBe(original.id);
    expect(duplicate.style).toEqual(original.style);

    useCvBuilderStore.getState().deleteCv(duplicate.id);
    expect(useCvBuilderStore.getState().cvs).toEqual([original]);
  });

  it('updates format, template, and style on the selected CV only', () => {
    useCvBuilderStore.getState().addCv('US');
    useCvBuilderStore.getState().addCv('UK');
    const [selected, other] = useCvBuilderStore.getState().cvs;

    useCvBuilderStore.getState().updateCvFormat(selected.id, 'German');
    useCvBuilderStore.getState().updateCvTemplate(selected.id, 'Modern');
    useCvBuilderStore.getState().updateCvStyle(selected.id, { accentColor: 'orange' });

    const [updated, unchanged] = useCvBuilderStore.getState().cvs;
    expect(updated).toMatchObject({
      id: selected.id,
      regionId: 'German',
      templateId: 'Modern',
      style: { accentColor: 'orange', paperSize: 'A4', country: 'German' },
    });
    expect(updated.updatedAt).not.toBe(selected.updatedAt);
    expect(unchanged).toEqual(other);
  });
});
