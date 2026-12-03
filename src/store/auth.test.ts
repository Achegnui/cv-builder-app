import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuthStore } from './auth';

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async () => null,
    setItem: async () => undefined,
    removeItem: async () => undefined,
  },
}));

vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

describe('mock authentication', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isLoggedIn: false,
      hasSeenTour: false,
      hasHydrated: true,
      hydrationError: false,
    });
  });

  it('stores only account details and accepts any 8-character password for a registered email', () => {
    const auth = useAuthStore.getState();
    auth.signUp('  Alex Morgan  ', 'ALEX@example.com');
    auth.logOut();

    expect(useAuthStore.getState().user).toEqual({
      id: expect.any(String),
      name: 'Alex Morgan',
      email: 'alex@example.com',
      photoUri: null,
    });
    expect(useAuthStore.getState()).not.toHaveProperty('password');
    expect(useAuthStore.getState().logIn('other@example.com', 'long-enough')).toBe(false);
    expect(useAuthStore.getState().logIn('alex@example.com', 'short')).toBe(false);
    expect(useAuthStore.getState().logIn('alex@example.com', 'not-stored')).toBe(true);
    expect(useAuthStore.getState().isLoggedIn).toBe(true);
  });

  it('clears the local account and resets tour state when account data is deleted', () => {
    useAuthStore.getState().signUp('Alex Morgan', 'alex@example.com');
    useAuthStore.getState().setHasSeenTour(true);

    useAuthStore.getState().deleteAccount();

    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().isLoggedIn).toBe(false);
    expect(useAuthStore.getState().hasSeenTour).toBe(false);
  });
});
