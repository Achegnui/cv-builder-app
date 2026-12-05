import { describe, expect, it } from 'vitest';

import { applyDoctorFix, getDoctorFindings, isValidCvDate } from './doctor';
import { emptyProfile, type CvProfile, type ExperienceRole } from './types';

function makeProfile(experience: ExperienceRole[], gpa = ''): CvProfile {
  return {
    ...emptyProfile,
    education: [{ id: 'edu-1', degree: 'BSc Computer Science', school: 'University of Bristol', classification: '', gpa, startYear: '2019', endYear: '2022' }],
    experience,
  };
}

function makeRole(id: string, company: string, start: string, end: string): ExperienceRole {
  return { id, title: `Role ${id}`, company, start, end, result: `Result ${id}` };
}

describe('CV Doctor profile checks', () => {
  it('finds duplicate employers without case or whitespace differences', () => {
    const profile = makeProfile([
      makeRole('first', 'Example Co', '2022-01', '2022-12'),
      makeRole('second', ' example co ', '2023-01', ''),
    ]);

    expect(getDoctorFindings(profile).map((finding) => finding.kind)).toContain('duplicate-employer');
  });

  it('moves a degree classification out of the GPA field', () => {
    const profile = makeProfile([], 'Upper second-class honours');
    const finding = getDoctorFindings(profile).find((item) => item.kind === 'gpa-classification');

    if (!finding) {
      throw new Error('Expected GPA classification finding');
    }
    const fixed = applyDoctorFix(profile, finding);
    expect(fixed.education[0].classification).toBe('Upper second-class honours');
    expect(fixed.education[0].gpa).toBe('');
  });

  it('detects mixed date formats and normalizes recognized month names', () => {
    const profile = makeProfile([
      makeRole('first', 'Example Co', '2022-01', '2022-12'),
      makeRole('second', 'Other Co', 'Jan 2023', ''),
    ]);
    const finding = getDoctorFindings(profile).find((item) => item.kind === 'mixed-date-formats');

    if (!finding) {
      throw new Error('Expected mixed date format finding');
    }
    expect(applyDoctorFix(profile, finding).experience[1].start).toBe('2023-01');
  });

  it('finds impossible dates, reversed ranges, and overlapping roles', () => {
    const profile = makeProfile([
      makeRole('impossible', 'One Co', '2022-13', ''),
      makeRole('reversed', 'Two Co', '2024-01', '2023-12'),
      makeRole('overlap-one', 'Three Co', '2020-01', '2020-12'),
      makeRole('overlap-two', 'Four Co', '2020-11', '2021-02'),
    ]);
    const findings = getDoctorFindings(profile);

    expect(findings.filter((finding) => finding.kind === 'invalid-dates')).toHaveLength(2);
    expect(findings.some((finding) => finding.kind === 'overlapping-dates')).toBe(true);
    expect(isValidCvDate('2022-13')).toBe(false);
    expect(isValidCvDate('Jul 2022')).toBe(true);
  });

  it('merges duplicate employer entries and preserves their results', () => {
    const profile = makeProfile([
      makeRole('first', 'Example Co', '2022-01', '2022-12'),
      makeRole('second', 'Example Co', '2023-01', '2023-06'),
    ]);
    const finding = getDoctorFindings(profile).find((item) => item.kind === 'duplicate-employer');

    if (!finding) {
      throw new Error('Expected duplicate employer finding');
    }
    const fixed = applyDoctorFix(profile, finding);
    expect(fixed.experience).toHaveLength(1);
    expect(fixed.experience[0].start).toBe('2022-01');
    expect(fixed.experience[0].end).toBe('2023-06');
    expect(fixed.experience[0].result).toContain('Result second');
  });
});
