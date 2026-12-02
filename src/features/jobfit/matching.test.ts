import { describe, expect, it } from 'vitest';

import { emptyProfile } from '../profile/types';
import {
  addVerifiedFactToCvText,
  getJobFitMatches,
  getJobFitScore,
  getVerifiedSuggestions,
} from './matching';
import type { VaultFact } from '../../store/cv-builder';

describe('job-fit matching', () => {
  it('classifies keywords and shows their exact evidence sources', () => {
    const profile = {
      ...emptyProfile,
      skills: { ...emptyProfile.skills, frontend: ['React'] },
      experience: [
        {
          id: 'role-1',
          title: 'Frontend Developer',
          company: 'Studio',
          start: '',
          end: '',
          result: 'Built a React dashboard',
        },
      ],
    };
    const facts: VaultFact[] = [
      { id: 'verified', label: 'TypeScript', category: 'Skills', verified: true },
      { id: 'unverified', label: 'AWS', category: 'Skills', verified: false },
    ];

    expect(getJobFitMatches('React TypeScript AWS Kubernetes', profile, facts)).toEqual([
      {
        keyword: 'React',
        strength: 'strong',
        evidence: ['Skills: React', 'Experience: Built a React dashboard'],
      },
      {
        keyword: 'TypeScript',
        strength: 'partial',
        evidence: ['Verified vault: TypeScript'],
      },
      {
        keyword: 'AWS',
        strength: 'gap',
        evidence: [],
      },
      {
        keyword: 'Kubernetes',
        strength: 'gap',
        evidence: [],
      },
    ]);
  });

  it('uses a deterministic weighted score and returns zero for no keywords', () => {
    const matches = getJobFitMatches(
      'React TypeScript Kubernetes',
      {
        ...emptyProfile,
        skills: { ...emptyProfile.skills, frontend: ['React'] },
        experience: [
          {
            id: 'role-1',
            title: '',
            company: '',
            start: '',
            end: '',
            result: 'Built with React',
          },
        ],
      },
      [{ id: 'fact-1', label: 'TypeScript', category: 'Skills', verified: true }],
    );

    expect(getJobFitScore(matches)).toBe(50);
    expect(getJobFitScore([])).toBe(0);
  });

  it('suggests only verified facts that share a posting keyword', () => {
    const facts: VaultFact[] = [
      { id: 'relevant', label: 'React and TypeScript', category: 'Skills', verified: true },
      { id: 'unverified', label: 'AWS', category: 'Skills', verified: false },
      { id: 'unrelated', label: 'PostgreSQL', category: 'Skills', verified: true },
    ];

    expect(getVerifiedSuggestions('React developer', facts)).toEqual([facts[0]]);
  });

  it('adds a verified fact without duplicating text already in the CV', () => {
    expect(addVerifiedFactToCvText('Built web apps', 'React and TypeScript')).toBe(
      'Built web apps\nReact and TypeScript',
    );
    expect(addVerifiedFactToCvText('React and TypeScript', 'React and TypeScript')).toBe(
      'React and TypeScript',
    );
  });
});
