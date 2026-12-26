import { describe, expect, it } from 'vitest';

import { buildUpdatedPersonal, findProfileConflicts, getBasicReviewItems, getVaultReviewItems } from './helpers';
import type { ExtractedCv } from './types';

describe('import mapping and conflict resolution', () => {
  const mockExtracted: ExtractedCv = {
    basicInfo: {
      phone: { text: '+1 555-0199', confidence: 0.9 },
      location: { text: 'New York, NY', confidence: 0.95 },
      role: { text: 'Senior Software Engineer', confidence: 0.9 },
    },
    experience: [{ text: 'Software Engineer at Acme Corp', confidence: 0.85 }],
    education: [{ text: 'BSc Computer Science', confidence: 0.9 }],
    skills: [{ text: 'TypeScript', confidence: 0.95 }],
    facts: [{ text: 'Led team of 5', confidence: 0.8 }],
  };

  it('generates basic review items and vault review items correctly', () => {
    expect(getBasicReviewItems(mockExtracted)).toHaveLength(3);
    expect(getVaultReviewItems(mockExtracted)).toHaveLength(4);
    expect(getBasicReviewItems(null)).toEqual([]);
    expect(getVaultReviewItems(null)).toEqual([]);
  });

  it('detects profile conflicts when incoming data differs from current profile', () => {
    const currentPersonal = {
      phone: '+1 555-0000',
      location: 'Boston, MA',
      role: 'Junior Engineer',
      fullName: 'Alex',
      email: 'alex@example.com',
      link: '',
    };
    const checkedMap = { 'b-phone': true, 'b-loc': true, 'b-role': true };
    const conflicts = findProfileConflicts(mockExtracted, currentPersonal, checkedMap);
    expect(conflicts).toHaveLength(3);
    expect(conflicts[0]).toEqual({ field: 'phone', current: '+1 555-0000', incoming: '+1 555-0199' });
  });

  it('respects keep or replace choices when building updated personal data', () => {
    const currentPersonal = {
      phone: '+1 555-0000',
      location: 'Boston, MA',
      role: 'Junior Engineer',
      fullName: 'Alex',
      email: 'alex@example.com',
      link: '',
    };
    const checkedMap = { 'b-phone': true, 'b-loc': true, 'b-role': true };
    const choices = { phone: 'keep' as const, location: 'replace' as const, role: 'replace' as const };

    const updated = buildUpdatedPersonal(mockExtracted, currentPersonal, checkedMap, choices);
    expect(updated.phone).toBe('+1 555-0000'); // kept
    expect(updated.location).toBe('New York, NY'); // replaced
    expect(updated.role).toBe('Senior Software Engineer'); // replaced
  });

  it('handles missing basicInfo fields gracefully', () => {
    const partialExtracted: ExtractedCv = {
      basicInfo: {
        phone: { text: '+1 555-0199', confidence: 0.9 },
      },
      experience: [],
      education: [],
      skills: [],
      facts: [],
    };
    expect(getBasicReviewItems(partialExtracted)).toHaveLength(1);
    expect(getBasicReviewItems(partialExtracted)[0].field).toBe('phone');
  });
});

