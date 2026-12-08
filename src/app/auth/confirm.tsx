import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { LoadingState } from '@/components';
import { supabase } from '@/lib/supabase';

export default function AuthConfirmRoute() {
  const { code, error: routeError } = useLocalSearchParams<{ code?: string; error?: string }>();

  useEffect(() => {
    async function verify() {
      if (routeError || !code) {
        router.replace('/(welcome)/51-link-expired' as any);
        return;
      }
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        router.replace('/(welcome)/51-link-expired' as any);
      } else {
        router.replace('/(welcome)/49-email-confirmed' as any);
      }
    }
    void verify();
  }, [code, routeError]);

  return <LoadingState label="Verifying confirmation link…" />;
}

