import { describe, expect, it } from 'vitest';

import { getProfileCompletion, getProfileSectionStatus } from './completion';
import { emptyProfile } from './types';

describe('profile completion', () => {
  it('starts at zero and counts only sections with their required information', () => {
    expect(getProfileCompletion(emptyProfile)).toBe(0);

    const profile = {
      ...emptyProfile,
      projects: [
        {
          id: 'project-1',
          title: 'Portfolio',
          stack: 'React',
          link: '',
          result: 'Published a portfolio',
        },
      ],
    };

    expect(getProfileSectionStatus(profile).projects).toBe(false);
    expect(getProfileCompletion(profile)).toBe(0);
    expect(
      getProfileCompletion({
        ...profile,
        projects: [{ ...profile.projects[0], link: 'https://example.com' }],
      }),
    ).toBe(14);
  });
});
