import { useAuthStore, type AuthUser } from '@/store/auth';
import { localProfileRepo } from './profileRepo';
import { localCvRepo } from './cvRepo';
import { localVaultRepo } from './vaultRepo';
import { localJobRepo } from './jobRepo';
import { Platform } from 'react-native';
import { supabase } from '@/lib/supabase';
import * as Linking from 'expo-linking';

export interface AuthRepo {
  getSession(): Promise<{ user: AuthUser | null; isLoggedIn: boolean; hasSeenTour: boolean; hasCompletedProfileSetup: boolean }>;
  signUp(input: { name: string; email: string; password?: string } | string, emailArg?: string, passwordArg?: string): Promise<void>;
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
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: Linking.createURL('auth/confirm') } });
    if (error) throw error;
    if (data.user) {
      useAuthStore.setState({
        user: { id: data.user.id, email: data.user.email || email, name, photoUri: null, emailConfirmed: !!data.user.email_confirmed_at, createdAt: data.user.created_at },
        isLoggedIn: true, hasCompletedProfileSetup: false,
      });
    }
  },
  async logIn(input, passwordArg) {
    const email = typeof input === 'object' && input !== null ? input.email : input;
    const password = typeof input === 'object' && input !== null ? input.password : (passwordArg ?? '');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.message.includes('Invalid login credentials')) throw new Error('Invalid email or password.');
      if (error.message.toLowerCase().includes('confirm')) throw new Error('Please confirm your email first');
      throw new Error(error.message);
    }
    const su = data.user;
    if (!su) return false;
    if (!su.email_confirmed_at) throw new Error('Please confirm your email first');
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', su.id).single();
    useAuthStore.setState({
      user: { id: su.id, email: su.email || '', name: (profile as any)?.display_name || su.user_metadata?.full_name || '', photoUri: (profile as any)?.photo_url || null, emailConfirmed: !!su.email_confirmed_at, createdAt: su.created_at },
      isLoggedIn: true,
    });
    return true;
  },
  async logOut() {
    await supabase.auth.signOut();
    for (const c of await localCvRepo.listCvs()) await localCvRepo.deleteCv(c.id);
    for (const f of await localVaultRepo.listFacts()) await localVaultRepo.removeFact(f.id);
    for (const j of await localJobRepo.listJobs()) await localJobRepo.removeJob(j.id);
    await localProfileRepo.saveProfile({ personal: { fullName: '', email: '', phone: '', location: '', role: '', link: '' }, experience: [], education: [], projects: [], skills: { frontend: [], backend: [], mobile: [], other: [] }, more: { certifications: [], awards: [], languages: [], publications: [], grants: [] } });
    useAuthStore.getState().deleteAccount();
  },
  async updateUser(patch) {
    const userId = useAuthStore.getState().user?.id;
    if (userId && patch.name) await supabase.from('profiles').update({ display_name: patch.name, updated_at: new Date().toISOString() }).eq('id', userId);
    useAuthStore.getState().updateProfile(patch);
  },
  async requestPasswordReset(email) {
    try { await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: Linking.createURL('auth/reset') }); } catch {}
  },
  async markTourSeen() { useAuthStore.getState().setHasSeenTour(true); },
  async confirmEmail() {
    const u = useAuthStore.getState().user;
    if (u) useAuthStore.setState({ user: { ...u, emailConfirmed: true, updatedAt: new Date().toISOString() } });
  },
  async verifyToken(_token) { return true; },
  async resendConfirmation() {
    const email = useAuthStore.getState().user?.email;
    if (!email) return;
    const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: Linking.createURL('auth/confirm') } });
    if (error) {
      if (error.message.toLowerCase().includes('rate limit') || error.status === 429) throw new Error('Too many requests. Please wait before requesting another confirmation email.');
      throw error;
    }
  },
  async resetPassword(password) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    await supabase.auth.signOut();
  },
  async deleteAllUserData() {
    const userId = useAuthStore.getState().user?.id;
    if (userId) {
      // TODO: Real account deletion is built later by a server function.
      try {
        await supabase.from('cvs').delete().eq('user_id', userId);
        await supabase.from('profile_items').delete().eq('user_id', userId);
        await supabase.from('vault_facts').delete().eq('user_id', userId);
        await supabase.from('saved_jobs').delete().eq('user_id', userId);
      } catch {}
    }
    const photoUri = useAuthStore.getState().user?.photoUri;
    if (photoUri && Platform.OS !== 'web') {
      try { const { File } = await import('expo-file-system'); const photo = new File(photoUri); if (photo.exists) await photo.delete(); } catch {}
    }
    for (const c of await localCvRepo.listCvs()) await localCvRepo.deleteCv(c.id);
    for (const f of await localVaultRepo.listFacts()) await localVaultRepo.removeFact(f.id);
    for (const j of await localJobRepo.listJobs()) await localJobRepo.removeJob(j.id);
    await localProfileRepo.saveProfile({ personal: { fullName: '', email: '', phone: '', location: '', role: '', link: '' }, experience: [], education: [], projects: [], skills: { frontend: [], backend: [], mobile: [], other: [] }, more: { certifications: [], awards: [], languages: [], publications: [], grants: [] } });
    await supabase.auth.signOut();
    useAuthStore.getState().deleteAccount();
  },
};
