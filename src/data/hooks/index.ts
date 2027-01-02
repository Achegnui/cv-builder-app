import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useCvBuilderStore } from '@/store/cv-builder';
import { useAuthStore } from '@/store/auth';
import { useLanguageStore } from '@/store/language';
import { localProfileRepo } from '../repositories/profileRepo';
import { localCvRepo } from '../repositories/cvRepo';
import { localVaultRepo } from '../repositories/vaultRepo';
import { localJobRepo } from '../repositories/jobRepo';
import { localAuthRepo } from '../repositories/authRepo';
import { localSettingsRepo } from '../repositories/settingsRepo';
import { localImportRepo } from '../repositories/importRepo';
import { localEntitlementRepo } from '../repositories/entitlementRepo';
import { localCoverLetterRepo } from '../repositories/coverLetterRepo';
import { cvShareRepo, type CvShare } from '../repositories/cvShareRepo';

export function useSession() {
  const user = useAuthStore((state) => state.user);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const hasSeenTour = useAuthStore((state) => state.hasSeenTour);
  const hasCompletedProfileSetup = useAuthStore((state) => state.hasCompletedProfileSetup);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const hydrationError = useAuthStore((state) => state.hydrationError);
  return {
    user,
    isLoggedIn,
    hasSeenTour,
    hasCompletedProfileSetup,
    hasHydrated,
    hydrationError,
    getSession: localAuthRepo.getSession,
  };
}

export function useAuthActions() {
  return {
    signUp: localAuthRepo.signUp,
    logIn: localAuthRepo.logIn,
    logOut: localAuthRepo.logOut,
    updateUser: localAuthRepo.updateUser,
    updateProfile: localAuthRepo.updateUser,
    requestPasswordReset: localAuthRepo.requestPasswordReset,
    requestReset: localAuthRepo.requestPasswordReset,
    confirmEmail: localAuthRepo.confirmEmail,
    verifyToken: localAuthRepo.verifyToken,
    verifyOtp: localAuthRepo.verifyOtp,
    resendConfirmation: localAuthRepo.resendConfirmation,
    resetPassword: localAuthRepo.resetPassword,
    markTourSeen: localAuthRepo.markTourSeen,
    setHasSeenTour: (hasSeenTour: boolean) => useAuthStore.getState().setHasSeenTour(hasSeenTour),
    setHasCompletedProfileSetup: (hasCompletedProfileSetup: boolean) => useAuthStore.getState().setHasCompletedProfileSetup(hasCompletedProfileSetup),
    deleteAccount: localAuthRepo.deleteAccount,
    deleteAllUserData: localAuthRepo.deleteAccount,
    rehydrate: () => {
      useAuthStore.setState({ hasHydrated: false, hydrationError: false });
      void useAuthStore.persist.rehydrate();
    },
  };
}
export function useEntitlement() {
  const entitlement = useCvBuilderStore((state) => state.entitlement);
  const user = useAuthStore((state) => state.user);
  const now = Date.now();
  const expiresAt = entitlement?.expiresAt ?? null;
  const isActive = Boolean(expiresAt && Date.parse(expiresAt) > now);
  const daysLeft = expiresAt && Number.isFinite(Date.parse(expiresAt))
    ? Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / (1000 * 60 * 60 * 24)))
    : 0;

  useEffect(() => {
    void localEntitlementRepo.getEntitlement();
  }, [user?.id]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        void localEntitlementRepo.getEntitlement();
      }
    });
    return () => {
      subscription.remove();
    };
  }, []);

  return {
    isActive,
    expiresAt,
    daysLeft,
    entitlement,
    getEntitlement: localEntitlementRepo.getEntitlement,
    refetch: localEntitlementRepo.getEntitlement,
    clearEntitlement: localEntitlementRepo.clearEntitlement,
  };
}


export function useLanguage() {
  const language = useLanguageStore((state) => state.language);
  return {
    language,
    getLanguage: localSettingsRepo.getLanguage,
    setLanguage: localSettingsRepo.setLanguage,
  };
}

export function useImport() {
  const extractedCv = useCvBuilderStore((state) => state.extractedCv);
  const setExtractedCv = useCvBuilderStore((state) => state.setExtractedCv);
  return {
    extractedCv,
    setExtractedCv,
    extractCv: localImportRepo.extractCv,
    applyImport: localImportRepo.applyImport,
  };
}

export function useProfile() {
  const profile = useCvBuilderStore((state) => state.profile);
  const saveProfileDefaults = useCvBuilderStore((state) => state.saveProfileDefaults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    if (!profile) {
      setLoading(true);
    }
    setError(null);
    try {
      await localProfileRepo.getProfile();
    } catch (err: any) {
      setError(err?.message || 'No connection. Try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchProfile();
  }, []);

  return {
    profile,
    loading,
    error,
    refetch: fetchProfile,
    saveProfileDefaults,
    saveAvatar: localProfileRepo.saveAvatar,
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCvs = async () => {
    if (cvs.length === 0) {
      setLoading(true);
    }
    setError(null);
    try {
      await localCvRepo.listCvs();
    } catch (err: any) {
      setError(err?.message || 'No connection. Try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchCvs();
  }, []);

  return {
    cvs,
    loading,
    error,
    refetch: fetchCvs,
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCv = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      await localCvRepo.getCv(id);
    } catch (err: any) {
      setError(err?.message || 'No connection. Try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchCv();
  }, [id]);

  return {
    cv,
    loading,
    error,
    refetch: fetchCv,
    updateCv: localCvRepo.updateCv,
    duplicateCv: localCvRepo.duplicateCv,
    deleteCv: localCvRepo.deleteCv,
  };
}

export function useVault() {
  const vaultFacts = useCvBuilderStore((state) => state.vaultFacts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFacts = async () => {
    if (vaultFacts.length === 0) {
      setLoading(true);
    }
    setError(null);
    try {
      await localVaultRepo.listFacts();
    } catch (err: any) {
      setError(err?.message || 'No connection. Try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchFacts();
  }, []);

  return {
    facts: vaultFacts,
    vaultFacts,
    loading,
    error,
    refetch: fetchFacts,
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = async () => {
    if (jobs.length === 0) {
      setLoading(true);
    }
    setError(null);
    try {
      await localJobRepo.listJobs();
    } catch (err: any) {
      setError(err?.message || 'No connection. Try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchJobs();
  }, []);

  return {
    jobs,
    activeJobId,
    activeJob,
    savedJob: activeJob,
    loading,
    error,
    refetch: fetchJobs,
    listJobs: localJobRepo.listJobs,
    getActiveJob: localJobRepo.getActiveJob,
    saveJob: localJobRepo.saveJob,
    saveSavedJob: localJobRepo.saveJob,
    updateJob: localJobRepo.updateJob,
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

export function useCoverLetters() {
  const [coverLetters, setCoverLetters] = useState<import('../repositories/coverLetterRepo').CoverLetter[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      setCoverLetters(await localCoverLetterRepo.listCoverLetters());
    } catch (err: any) {
      setError(err?.message || 'Could not load cover letters.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refetch();
  }, []);

  return {
    coverLetters,
    loading,
    error,
    refetch,
    draftCoverLetter: localCoverLetterRepo.draftCoverLetter,
    createCoverLetter: localCoverLetterRepo.createCoverLetter,
    updateCoverLetter: localCoverLetterRepo.updateCoverLetter,
    deleteCoverLetter: localCoverLetterRepo.deleteCoverLetter,
  };
}

export function useCvShare(cvId?: string) {
  const [share, setShare] = useState<CvShare | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    if (!cvId) return;
    setLoading(true);
    setError(null);
    try {
      setShare(await cvShareRepo.getOrCreateShare(cvId));
    } catch (err: any) {
      setError(err?.message || 'Could not load share link.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refetch();
  }, [cvId]);

  return {
    share,
    loading,
    error,
    refetch,
    updateShare: cvShareRepo.updateShare,
    newShare: cvShareRepo.newShare,
  };
}
