import { useCvBuilderStore } from '@/store/cv-builder';
import { localProfileRepo } from '../repositories/profileRepo';
import { localCvRepo } from '../repositories/cvRepo';

export function useProfile() {
  const profile = useCvBuilderStore((state) => state.profile);
  const saveProfileDefaults = useCvBuilderStore((state) => state.saveProfileDefaults);
  return {
    profile,
    saveProfileDefaults,
    getProfile: localProfileRepo.getProfile,
    saveProfile: localProfileRepo.saveProfile,
    updateProfile: localProfileRepo.saveProfile,
    addItem: localProfileRepo.addItem,
    updateItem: localProfileRepo.updateItem,
    removeItem: localProfileRepo.removeItem,
    reorderItems: localProfileRepo.reorderItems,
  };
}

export function useCvs() {
  const cvs = useCvBuilderStore((state) => state.cvs);
  return {
    cvs,
    loading: false,
    listCvs: localCvRepo.listCvs,
    getCv: localCvRepo.getCv,
    createCv: localCvRepo.createCv,
    addCv: localCvRepo.createCv,
    updateCv: localCvRepo.updateCv,
    deleteCv: localCvRepo.deleteCv,
    duplicateCv: localCvRepo.duplicateCv,
  };
}

export function useCv(id?: string) {
  const cv = useCvBuilderStore((state) => state.cvs.find((c) => c.id === id) ?? null);
  return {
    cv,
    updateCv: localCvRepo.updateCv,
    duplicateCv: localCvRepo.duplicateCv,
    deleteCv: localCvRepo.deleteCv,
  };
}
