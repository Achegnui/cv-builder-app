import { extractCv } from '@/features/import/extract';
import { localProfileRepo } from './profileRepo';
import { localVaultRepo } from './vaultRepo';
import { buildUpdatedPersonal, getVaultReviewItems } from '@/features/import/helpers';
import { createProfileEntryId } from '@/features/profile/types';
import type { ExtractedCv } from '@/features/import/types';

export interface ImportRepo {
  extractCv(file: { name?: string; size?: number; uri?: string; mimeType?: string }): Promise<ExtractedCv>;
  applyImport(extracted: ExtractedCv, map: Record<string, boolean>, choices?: Record<string, 'keep' | 'replace'>): Promise<void>;
}

export const localImportRepo: ImportRepo = {
  async extractCv(file) {
    return await extractCv(file);
  },
  async applyImport(extracted, map, choices = {}) {
    const profile = await localProfileRepo.getProfile();
    const personal = buildUpdatedPersonal(extracted, profile.personal, map, choices);
    const newEducationEntries = extracted.education
      .map((item: any, i: number) => ({ id: `edu-${i}`, text: item.text }))
      .filter((i: any) => map[i.id])
      .map((i: any) => ({
        id: createProfileEntryId(),
        degree: i.text,
        school: '',
        classification: '',
        gpa: '',
        startYear: '',
        endYear: '',
      }));
    const updatedEducation = [...profile.education, ...newEducationEntries];
    await localProfileRepo.saveProfile({ personal, education: updatedEducation });

    const vault = getVaultReviewItems(extracted);
    const itemsToAdd = vault.filter((i) => map[i.id]).map((i) => ({ label: i.label, category: 'Imported from CV' }));
    if (itemsToAdd.length > 0) {
      await localVaultRepo.addImportedFacts(itemsToAdd);
    }
  },
};
