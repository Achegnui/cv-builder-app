import { useCvBuilderStore } from '@/store/cv-builder';
import { localProfileRepo } from '../repositories/profileRepo';
import { localCvRepo } from '../repositories/cvRepo';
import { localVaultRepo } from '../repositories/vaultRepo';
import { localJobRepo } from '../repositories/jobRepo';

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

export function useVault() {
  const vaultFacts = useCvBuilderStore((state) => state.vaultFacts);
  return {
    facts: vaultFacts,
    vaultFacts,
    loading: false,
    listFacts: localVaultRepo.listFacts,
    addFact: localVaultRepo.addFact,
    updateFact: localVaultRepo.updateFact,
    setVerified: localVaultRepo.setVerified,
    setVaultFactVerified: localVaultRepo.setVerified,
    removeFact: localVaultRepo.removeFact,
    deleteFact: localVaultRepo.removeFact,
    addImportedFacts: localVaultRepo.addImportedFacts,
  };
}

export function useJobs() {
  const jobs = useCvBuilderStore((state) => state.jobs);
  const activeJobId = useCvBuilderStore((state) => state.activeJobId);
  const activeJob = jobs.find((j) => j.id === activeJobId) ?? jobs[0] ?? null;
  return {
    jobs,
    activeJobId,
    activeJob,
    savedJob: activeJob,
    loading: false,
    listJobs: localJobRepo.listJobs,
    getActiveJob: localJobRepo.getActiveJob,
    saveJob: localJobRepo.saveJob,
    saveSavedJob: localJobRepo.saveJob,
    startJobFit: async (posting: string, initialCvText: string) => {
      const job = await localJobRepo.saveJob(posting);
      useCvBuilderStore.setState({ jobFitCvText: initialCvText, jobFitDecision: null });
      return job;
    },
    setActiveJob: localJobRepo.setActiveJob,
    removeJob: localJobRepo.removeJob,
    deleteJob: localJobRepo.removeJob,
  };
}
