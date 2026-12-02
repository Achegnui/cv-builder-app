import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { useEffect, useState } from 'react';

import { ErrorState, LoadingState } from '@/components';
import { loadLanguage } from '@/store/language';
import { fontAssets } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error('Application rendering failed:', error);
  }, [error]);

  return <ErrorState onRetry={retry} />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const [languageReady, setLanguageReady] = useState(false);
  const [languageError, setLanguageError] = useState(false);
  const [languageAttempt, setLanguageAttempt] = useState(0);

  useEffect(() => {
    if (fontsLoaded || fontError || languageReady) {
      void SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded, languageReady]);

  useEffect(() => {
    let active = true;
    loadLanguage()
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
  }, [languageAttempt]);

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
