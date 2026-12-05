import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { LoadingState } from '@/components';
import { useAuthActions } from '@/data/hooks';

export default function AuthResetRoute() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const { verifyToken } = useAuthActions();

  useEffect(() => {
    async function check() {
      const isValid = await verifyToken(token || '');
      if (isValid) {
        router.replace('/(welcome)/50-set-new-password' as any);
      } else {
        router.replace('/(welcome)/51-link-expired' as any);
      }
    }
    void check();
  }, [token, verifyToken]);

  return <LoadingState label="Verifying link…" />;
}
