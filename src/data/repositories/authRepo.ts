import { useAuthStore, type AuthUser } from '@/store/auth';
import { localProfileRepo } from './profileRepo';
import { localCvRepo } from './cvRepo';
import { localVaultRepo } from './vaultRepo';
import { localJobRepo } from './jobRepo';
import { Platform } from 'react-native';

export interface AuthRepo {
  getSession(): Promise<{ user: AuthUser | null; isLoggedIn: boolean; hasSeenTour: boolean; hasCompletedProfileSetup: boolean }>;
  signUp(input: { name: string; email: string } | string, emailArg?: string): Promise<void>;
  logIn(input: { email: string; password: string } | string, passwordArg?: string): Promise<boolean>;
  logOut(): Promise<void>;
  updateUser(patch: Partial<Pick<AuthUser, 'name' | 'email' | 'photoUri'>>): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  markTourSeen(): Promise<void>;
  deleteAllUserData(): Promise<void>;
  confirmEmail(): Promise<void>;
  verifyToken(token: string): Promise<boolean>;
  resendConfirmation(): Promise<void>;
  resetPassword(password: string): Promise<void>;
}

export const localAuthRepo: AuthRepo = {
  async getSession() {
    const state = useAuthStore.getState();
    return {
      user: state.user,
      isLoggedIn: state.isLoggedIn,
      hasSeenTour: state.hasSeenTour,
      hasCompletedProfileSetup: state.hasCompletedProfileSetup,
    };
  },
  async signUp(input, emailArg) {
    const name = typeof input === 'object' && input !== null ? input.name : input;
    const email = typeof input === 'object' && input !== null ? input.email : (emailArg ?? '');
    useAuthStore.getState().signUp(name, email);
  },
  async logIn(input, passwordArg) {
    const email = typeof input === 'object' && input !== null ? input.email : input;
    const password = typeof input === 'object' && input !== null ? input.password : (passwordArg ?? '');
    return useAuthStore.getState().logIn(email, password);
  },
  async logOut() {
    useAuthStore.getState().logOut();
  },
  async updateUser(patch) {
    useAuthStore.getState().updateProfile(patch);
  },
  async requestPasswordReset(email) {
    useAuthStore.getState().requestReset(email);
  },
  async markTourSeen() {
    useAuthStore.getState().setHasSeenTour(true);
  },
  async confirmEmail() {
    useAuthStore.getState().confirmEmail();
  },
  async verifyToken(token) {
    return useAuthStore.getState().verifyToken(token);
  },
  async resendConfirmation() {
    useAuthStore.getState().resendConfirmation();
  },
  async resetPassword(password) {
    useAuthStore.getState().resetPassword(password);
  },
  async deleteAllUserData() {
    const photoUri = useAuthStore.getState().user?.photoUri;
    if (photoUri && Platform.OS !== 'web') {
      try {
        const { File } = await import('expo-file-system');
        const photo = new File(photoUri);
        if (photo.exists) {
          await photo.delete();
        }
      } catch {}
    }
    const cvs = await localCvRepo.listCvs();
    for (const c of cvs) {
      await localCvRepo.deleteCv(c.id);
    }
    const facts = await localVaultRepo.listFacts();
    for (const f of facts) {
      await localVaultRepo.removeFact(f.id);
    }
    const jobs = await localJobRepo.listJobs();
    for (const j of jobs) {
      await localJobRepo.removeJob(j.id);
    }
    await localProfileRepo.saveProfile({
      personal: { fullName: '', email: '', phone: '', location: '', role: '', link: '' },
      experience: [],
      education: [],
      projects: [],
      skills: { frontend: [], backend: [], mobile: [], other: [] },
      more: { certifications: [], awards: [], languages: [], publications: [], grants: [] },
    });
    useAuthStore.getState().deleteAccount();
  },
};
