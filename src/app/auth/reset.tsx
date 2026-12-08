import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { LoadingState } from '@/components';
import { supabase } from '@/lib/supabase';

export default function AuthResetRoute() {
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
        router.replace('/(welcome)/50-set-new-password' as any);
      }
    }
    void verify();
  }, [code, routeError]);

  return <LoadingState label="Verifying link…" />;
}

