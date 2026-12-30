import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Stack, type ErrorBoundaryProps, usePathname, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';

import { ErrorState, LoadingState } from '@/components';
import { useLanguage, useSession } from '@/data/hooks';
import { fontAssets, loadThemeMode, useTheme } from '@/theme';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/auth';

void SplashScreen.preventAutoHideAsync();

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error('Application rendering failed:', error);
  }, [error]);

  return <ErrorState onRetry={retry} />;
}

function RouteGuard() {
  const { isLoggedIn, user } = useSession();
  const recoveryInProgress = useAuthStore((state) => state.recoveryInProgress);
  const pathname = usePathname();

  useEffect(() => {
    if (recoveryInProgress) {
      if (!pathname.includes('50-set-new-password')) {
        router.replace('/(welcome)/50-set-new-password' as any);
      }
      return;
    }

    if (isLoggedIn && user && user.emailConfirmed === false) {
      const allowed =
        pathname.includes('48-confirm-email') ||
        pathname.includes('49-email-confirmed') ||
        pathname.includes('01-splash') ||
        pathname === '/' ||
        pathname === '';
      if (!allowed) {
        router.replace('/(welcome)/48-confirm-email' as any);
      }
    }
  }, [isLoggedIn, user, pathname, recoveryInProgress]);

  return null;
}

export default function RootLayout() {
  const { getLanguage } = useLanguage();
  const { isDark } = useTheme();

  useEffect(() => {
    void loadThemeMode();
  }, []);
  const [fontsLoaded, setFontsLoaded] = useState(() => {
    try {
      return Object.keys(fontAssets).every((fontName) => Font.isLoaded(fontName));
    } catch {
      return false;
    }
  });
  const [fontError, setFontError] = useState<Error | null>(null);
  const [languageReady, setLanguageReady] = useState(false);
  const [languageError, setLanguageError] = useState(false);
  const [languageAttempt, setLanguageAttempt] = useState(0);

  useEffect(() => {
    void SplashScreen.hideAsync().catch(() => {});
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const su = session.user;
        const isConfirmed = !!su.email_confirmed_at;
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', su.id).single();
        useAuthStore.setState({
          user: {
            id: su.id,
            email: su.email || '',
            name: (profile as any)?.display_name || su.user_metadata?.full_name || '',
            photoUri: (profile as any)?.photo_url || null,
            emailConfirmed: isConfirmed,
            createdAt: su.created_at,
          },
          isLoggedIn: true,
        });
      } else {
        useAuthStore.setState({ user: null, isLoggedIn: false });
      }
    });
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    Font.loadAsync(fontAssets)
      .then(() => {
        if (active) {
          setFontsLoaded(true);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setFontError(err instanceof Error ? err : new Error(String(err)));
        }
      })
      .finally(() => {
        void SplashScreen.hideAsync().catch(() => {});
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError || languageReady) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontError, fontsLoaded, languageReady]);

  useEffect(() => {
    let active = true;
    getLanguage()
      .catch((error: unknown) => {
        console.error('Could not load the saved language:', error);
        if (active) {
          setLanguageError(true);
        }
      })
      .finally(() => {
        if (active) {
          setLanguageReady(true);
        }
        void SplashScreen.hideAsync().catch(() => {});
      });

    return () => {
      active = false;
    };
  }, [getLanguage, languageAttempt]);

  if (fontError) {
    void SplashScreen.hideAsync().catch(() => {});
    throw fontError;
  }

  if (languageError) {
    return (
      <ErrorState
        description="Your saved language could not be loaded. Please try again."
        onRetry={() => {
          setLanguageReady(false);
          setLanguageError(false);
          setLanguageAttempt((attempt) => attempt + 1);
        }}
      />
    );
  }

  if (!fontsLoaded || !languageReady) {
    return <LoadingState label="Loading your CV Builder…" />;
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <RouteGuard />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}




