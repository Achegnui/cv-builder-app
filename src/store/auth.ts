import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const serverStorage = {
  getItem: async () => null,
  setItem: async () => undefined,
  removeItem: async () => undefined,
};

const getAuthStorage = () =>
  Platform.OS === 'web' && typeof window === 'undefined' ? serverStorage : AsyncStorage;

export type AuthUser = {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  name: string;
  email: string;
  photoUri: string | null;
  emailConfirmed?: boolean;
};

type AuthState = {
  user: AuthUser | null;
  isLoggedIn: boolean;
  hasSeenTour: boolean;
  hasCompletedProfileSetup: boolean;
  recoveryInProgress: boolean;
  hasHydrated: boolean;
  hydrationError: boolean;
  setUser: (user: AuthUser | null) => void;
  setIsLoggedIn: (isLoggedIn: boolean) => void;
  setRecoveryInProgress: (recoveryInProgress: boolean) => void;
  deleteAccount: () => void;
  setHasSeenTour: (hasSeenTour: boolean) => void;
  setHasCompletedProfileSetup: (hasCompletedProfileSetup: boolean) => void;
  updateProfile: (profile: Partial<Pick<AuthUser, 'name' | 'email' | 'photoUri'>>) => void;
  signUp: (name: string, email: string) => void;
  logIn: (email: string, password: string) => boolean;
  logOut: () => void;
  confirmEmail: () => void;
  verifyToken: (token: string) => boolean;
  resendConfirmation: () => void;
  resetPassword: (password: string) => void;
  requestReset: (email: string) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoggedIn: false,
      hasSeenTour: false,
      hasCompletedProfileSetup: false,
      recoveryInProgress: false,
      hasHydrated: false,
      hydrationError: false,
      setUser: (user) => set({ user, isLoggedIn: !!user }),
      setIsLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
      setRecoveryInProgress: (recoveryInProgress) => set({ recoveryInProgress }),
      deleteAccount: () =>
        set({
          user: null,
          isLoggedIn: false,
          hasSeenTour: false,
          hasCompletedProfileSetup: false,
          recoveryInProgress: false,
        }),
      setHasSeenTour: (hasSeenTour) => set({ hasSeenTour }),
      setHasCompletedProfileSetup: (hasCompletedProfileSetup) => set({ hasCompletedProfileSetup }),
      updateProfile: (profile) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...profile, updatedAt: new Date().toISOString() } : null,
        })),
      signUp: (name, email) => {
        const now = new Date().toISOString();
        set({
          user: { id: `user-${Date.now()}`, createdAt: now, updatedAt: now, name: name.trim(), email: email.trim().toLowerCase(), photoUri: null, emailConfirmed: false },
          isLoggedIn: true, hasCompletedProfileSetup: false,
        });
      },
      logIn: (email, password) => {
        const registeredUser = get().user;
        const canLogIn = registeredUser?.email === email.trim().toLowerCase() && password.length >= 8;
        if (canLogIn) set({ isLoggedIn: true });
        return canLogIn;
      },
      logOut: () => set({ isLoggedIn: false }),
      requestReset: () => {},
      confirmEmail: () => set((state) => ({ user: state.user ? { ...state.user, emailConfirmed: true } : null })),
      verifyToken: (token) => token === 'valid',
      resendConfirmation: () => {},
      resetPassword: () => {},
    }),
    {
      name: '@cv-builder/auth',
      storage: createJSONStorage(getAuthStorage),
      version: 1,
      migrate: (persistedState: any, _version: number) => {
        if (persistedState && persistedState.user) {
          const now = new Date().toISOString();
          if (!persistedState.user.createdAt) {
            persistedState.user.createdAt = now;
          }
          if (!persistedState.user.updatedAt) {
            persistedState.user.updatedAt = now;
          }
          if (!persistedState.user.id) {
            persistedState.user.id = `user-${Date.now()}`;
          }
        }
        return persistedState;
      },
      partialize: (state) => ({
        user: state.user,
        isLoggedIn: state.isLoggedIn,
        hasSeenTour: state.hasSeenTour,
        hasCompletedProfileSetup: state.hasCompletedProfileSetup,
      }),
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.error('Could not load the saved account:', error);
          useAuthStore.setState({ hasHydrated: true, hydrationError: true });
          return;
        }

        useAuthStore.setState({ hasHydrated: true });
      },
    },
  ),
);

