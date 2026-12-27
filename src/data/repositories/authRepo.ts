import { useAuthStore, type AuthUser } from '@/store/auth';
import { localProfileRepo } from './profileRepo';
import { localCvRepo } from './cvRepo';
import { localVaultRepo } from './vaultRepo';
import { localJobRepo } from './jobRepo';
import { localEntitlementRepo } from './entitlementRepo';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';

export interface AuthRepo {
  getSession(): Promise<{ user: AuthUser | null; isLoggedIn: boolean; hasSeenTour: boolean; hasCompletedProfileSetup: boolean }>;
  signUp(input: { name: string; email: string; password?: string } | string, emailArg?: string, passwordArg?: string): Promise<void>;
  logIn(input: { email: string; password: string } | string, passwordArg?: string): Promise<boolean>;
  logOut(): Promise<void>;
  updateUser(patch: Partial<Pick<AuthUser, 'name' | 'email' | 'photoUri'>>): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  markTourSeen(): Promise<void>;
  deleteAccount(): Promise<void>;
  deleteAllUserData(): Promise<void>;
  confirmEmail(): Promise<void>;
  verifyToken(token: string): Promise<boolean>;
  verifyOtp(email: string, token: string, type: 'signup' | 'recovery'): Promise<any>;
  resendConfirmation(emailArg?: string): Promise<void>;
  resetPassword(password: string): Promise<void>;
}


export const localAuthRepo: AuthRepo = {
  async getSession() {
    const { data } = await supabase.auth.getSession();
    const su = data?.session?.user;
    const st = useAuthStore.getState();
    if (su) {
      return {
        user: st.user ?? { id: su.id, email: su.email || '', name: su.user_metadata?.full_name || '', photoUri: null, emailConfirmed: !!su.email_confirmed_at, createdAt: su.created_at },
        isLoggedIn: true, hasSeenTour: st.hasSeenTour, hasCompletedProfileSetup: st.hasCompletedProfileSetup,
      };
    }
    return { user: st.user, isLoggedIn: st.isLoggedIn, hasSeenTour: st.hasSeenTour, hasCompletedProfileSetup: st.hasCompletedProfileSetup };
  },
  async signUp(input, emailArg, passwordArg) {
    const name = typeof input === 'object' && input !== null ? input.name : (input ?? '');
    const email = typeof input === 'object' && input !== null ? input.email : (emailArg ?? '');
    const password = typeof input === 'object' && input !== null ? (input as any).password : (passwordArg ?? '');
    const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
    if (error) throw error;
  },
  async logIn(input, passwordArg) {
    const email = typeof input === 'object' && input !== null ? input.email : input;
    const password = typeof input === 'object' && input !== null ? input.password : (passwordArg ?? '');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.message.includes('Invalid login credentials')) throw new Error('Invalid email or password.');
      if (error.message.toLowerCase().includes('confirm') || error.message.toLowerCase().includes('email not confirmed')) throw new Error('Email not confirmed');
      throw new Error(error.message);
    }
    const su = data.user;
    if (!su) return false;
    if (!su.email_confirmed_at) throw new Error('Email not confirmed');
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', su.id).single();
    useAuthStore.setState({
      user: { id: su.id, email: su.email || '', name: (profile as any)?.display_name || su.user_metadata?.full_name || '', photoUri: (profile as any)?.photo_url || null, emailConfirmed: !!su.email_confirmed_at, createdAt: su.created_at },
      isLoggedIn: true,
    });
    return true;
  },
  async logOut() {
    try { for (const c of await localCvRepo.listCvs()) await localCvRepo.deleteCv(c.id); } catch {}
    try { for (const f of await localVaultRepo.listFacts()) await localVaultRepo.removeFact(f.id); } catch {}
    try { for (const j of await localJobRepo.listJobs()) await localJobRepo.removeJob(j.id); } catch {}
    try {
      await localProfileRepo.saveProfile({ personal: { fullName: '', email: '', phone: '', location: '', role: '', link: '' }, experience: [], education: [], projects: [], skills: { frontend: [], backend: [], mobile: [], other: [] }, more: { certifications: [], awards: [], languages: [], publications: [], grants: [] } });
    } catch {}
    await supabase.auth.signOut();
    await localEntitlementRepo.clearEntitlement();
    useAuthStore.getState().deleteAccount();
  },
  async updateUser(patch) {
    const userId = useAuthStore.getState().user?.id;
    if (userId && patch.name) await supabase.from('profiles').update({ display_name: patch.name, updated_at: new Date().toISOString() }).eq('id', userId);
    useAuthStore.getState().updateProfile(patch);
  },
  async requestPasswordReset(email) {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      if (error) {
        if (error.message.toLowerCase().includes('rate limit') || error.status === 429) {
          throw new Error('Please wait a moment before asking again.');
        }
      }
    } catch (e: any) {
      if (e?.message?.includes('Please wait')) throw e;
    }
  },
  async markTourSeen() { useAuthStore.getState().setHasSeenTour(true); },
  async confirmEmail() {
    const u = useAuthStore.getState().user;
    if (u) useAuthStore.setState({ user: { ...u, emailConfirmed: true, updatedAt: new Date().toISOString() } });
  },
  async verifyToken(_token) { return true; },
  async verifyOtp(email, token, type) {
    const { data, error } = await supabase.auth.verifyOtp({ email, token, type });
    if (error) {
      if (error.message.toLowerCase().includes('rate limit') || error.status === 429) {
        throw new Error('Please wait a moment before asking again.');
      }
      throw error;
    }
    return data;
  },
  async resendConfirmation(emailArg) {
    const email = emailArg || useAuthStore.getState().user?.email;
    if (!email) return;
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    if (error) {
      if (error.message.toLowerCase().includes('rate limit') || error.status === 429) throw new Error('Please wait a moment before asking again.');
      throw error;
    }
  },
  async resetPassword(password) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    await supabase.auth.signOut();
  },
  async deleteAccount() {
    const { data, error } = await supabase.functions.invoke('delete-account', {
      body: { confirm: true },
    });
    if (error || data?.ok === false) {
      throw new Error('Could not delete your account. Try again.');
    }
    const photoUri = useAuthStore.getState().user?.photoUri;
    if (photoUri && Platform.OS !== 'web') {
      try { const FileSystem = await import('expo-file-system/legacy'); const info = await FileSystem.getInfoAsync(photoUri); if (info.exists) await FileSystem.deleteAsync(photoUri); } catch {}
    }
    try { for (const c of await localCvRepo.listCvs()) await localCvRepo.deleteCv(c.id); } catch {}
    try { for (const f of await localVaultRepo.listFacts()) await localVaultRepo.removeFact(f.id); } catch {}
    try { for (const j of await localJobRepo.listJobs()) await localJobRepo.removeJob(j.id); } catch {}
    try {
      await localProfileRepo.saveProfile({ personal: { fullName: '', email: '', phone: '', location: '', role: '', link: '' }, experience: [], education: [], projects: [], skills: { frontend: [], backend: [], mobile: [], other: [] }, more: { certifications: [], awards: [], languages: [], publications: [], grants: [] } });
    } catch {}
    await supabase.auth.signOut({ scope: 'local' });
    useAuthStore.getState().deleteAccount();
    router.replace('/(welcome)/02-welcome');
  },
  async deleteAllUserData() {
    await localAuthRepo.deleteAccount();
  },
};
