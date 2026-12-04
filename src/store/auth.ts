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
  name: string;
  email: string;
  photoUri: string | null;
};

type AuthState = {
  user: AuthUser | null;
  isLoggedIn: boolean;
  hasSeenTour: boolean;
  hasCompletedProfileSetup: boolean;
  hasHydrated: boolean;
  hydrationError: boolean;
  signUp: (name: string, email: string) => void;
  logIn: (email: string, password: string) => boolean;
  logOut: () => void;
  deleteAccount: () => void;
  setHasSeenTour: (hasSeenTour: boolean) => void;
  setHasCompletedProfileSetup: (hasCompletedProfileSetup: boolean) => void;
  updateProfile: (profile: Partial<Pick<AuthUser, 'name' | 'email' | 'photoUri'>>) => void;
  requestReset: (email: string) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoggedIn: false,
      hasSeenTour: false,
      hasCompletedProfileSetup: false,
      hasHydrated: false,
      hydrationError: false,
      // TODO: Replace this device-local mock with a real auth provider before production.
      signUp: (name, email) =>
        set({
          user: {
            id: `user-${Date.now()}`,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            photoUri: null,
          },
          isLoggedIn: true,
          hasCompletedProfileSetup: false,
        }),
      logIn: (email, password) => {
        const registeredUser = get().user;
        const canLogIn =
          registeredUser?.email === email.trim().toLowerCase() && password.length >= 8;

        if (canLogIn) {
          set({ isLoggedIn: true });
        }

        return canLogIn;
      },
      logOut: () => set({ isLoggedIn: false }),
      deleteAccount: () =>
        set({
          user: null,
          isLoggedIn: false,
          hasSeenTour: false,
          hasCompletedProfileSetup: false,
        }),
      setHasSeenTour: (hasSeenTour) => set({ hasSeenTour }),
      setHasCompletedProfileSetup: (hasCompletedProfileSetup) => set({ hasCompletedProfileSetup }),
      updateProfile: (profile) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...profile } : null,
        })),
      requestReset: (_email) => undefined,
    }),
    {
      name: '@cv-builder/auth',
      storage: createJSONStorage(getAuthStorage),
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
