import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { useEffect, useState } from 'react';

import { ErrorState, LoadingState } from '@/components';
import { useLanguage } from '@/data/hooks';
import { fontAssets } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error('Application rendering failed:', error);
  }, [error]);

  return <ErrorState onRetry={retry} />;
}

export default function RootLayout() {
  const { getLanguage } = useLanguage();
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
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError || languageReady) {
      void SplashScreen.hideAsync();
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
      });

    return () => {
      active = false;
    };
  }, [getLanguage, languageAttempt]);

  if (fontError) {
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

  return <Stack screenOptions={{ headerShown: false }} />;
}


