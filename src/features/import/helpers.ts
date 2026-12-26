import type { CvProfile } from '../profile/types';
import type { ExtractedCv } from './types';

export type ReviewItem = {
  id: string;
  category: 'basic' | 'vault';
  field?: 'phone' | 'location' | 'role';
  label: string;
  confidence: number;
};

export type ConflictField = {
  field: 'phone' | 'location' | 'role';
  current: string;
  incoming: string;
};

export function getBasicReviewItems(cv: ExtractedCv | null): ReviewItem[] {
  if (!cv || !cv.basicInfo) return [];
  const items: ReviewItem[] = [];
  if (cv.basicInfo.phone?.text) {
    items.push({ id: 'b-phone', category: 'basic', field: 'phone', label: `Phone: ${cv.basicInfo.phone.text}`, confidence: cv.basicInfo.phone.confidence });
  }
  if (cv.basicInfo.location?.text) {
    items.push({ id: 'b-loc', category: 'basic', field: 'location', label: `Location: ${cv.basicInfo.location.text}`, confidence: cv.basicInfo.location.confidence });
  }
  if (cv.basicInfo.role?.text) {
    items.push({ id: 'b-role', category: 'basic', field: 'role', label: `Role: ${cv.basicInfo.role.text}`, confidence: cv.basicInfo.role.confidence });
  }
  return items;
}

export function getVaultReviewItems(cv: ExtractedCv | null): ReviewItem[] {
  if (!cv) return [];
  return [
    ...cv.experience.map((item, i) => ({ id: `exp-${i}`, category: 'vault' as const, label: item.text, confidence: item.confidence })),
    ...cv.education.map((item, i) => ({ id: `edu-${i}`, category: 'vault' as const, label: item.text, confidence: item.confidence })),
    ...cv.skills.map((item, i) => ({ id: `skl-${i}`, category: 'vault' as const, label: item.text, confidence: item.confidence })),
    ...cv.facts.map((item, i) => ({ id: `fct-${i}`, category: 'vault' as const, label: item.text, confidence: item.confidence })),
  ];
}

export function findProfileConflicts(
  cv: ExtractedCv,
  personal: CvProfile['personal'],
  checkedMap: Record<string, boolean>,
): ConflictField[] {
  const pairs: Array<{ id: string; field: ConflictField['field']; val: string }> = [];
  if (cv.basicInfo?.phone?.text?.trim()) {
    pairs.push({ id: 'b-phone', field: 'phone', val: cv.basicInfo.phone.text.trim() });
  }
  if (cv.basicInfo?.location?.text?.trim()) {
    pairs.push({ id: 'b-loc', field: 'location', val: cv.basicInfo.location.text.trim() });
  }
  if (cv.basicInfo?.role?.text?.trim()) {
    pairs.push({ id: 'b-role', field: 'role', val: cv.basicInfo.role.text.trim() });
  }
  return pairs.reduce<ConflictField[]>((acc, { id, field, val }) => {
    const cur = personal[field]?.trim() ?? '';
    if (checkedMap[id] && val && cur && cur !== val) acc.push({ field, current: cur, incoming: val });
    return acc;
  }, []);
}

export function buildUpdatedPersonal(
  cv: ExtractedCv,
  personal: CvProfile['personal'],
  checkedMap: Record<string, boolean>,
  choices: Record<string, 'keep' | 'replace'>,
): CvProfile['personal'] {
  const next = { ...personal };
  const fields: Array<{ id: string; key: ConflictField['field']; val?: string }> = [
    { id: 'b-phone', key: 'phone', val: cv.basicInfo?.phone?.text?.trim() },
    { id: 'b-loc', key: 'location', val: cv.basicInfo?.location?.text?.trim() },
    { id: 'b-role', key: 'role', val: cv.basicInfo?.role?.text?.trim() },
  ];
  fields.forEach(({ id, key, val }) => {
    if (!checkedMap[id] || !val) return;
    const cur = next[key]?.trim() ?? '';
    if (!cur || choices[key] === 'replace') next[key] = val;
  });
  return next;
}
