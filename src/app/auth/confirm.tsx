import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { LoadingState } from '@/components';
import { useAuthActions } from '@/data/hooks';

export default function AuthConfirmRoute() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const { verifyToken, confirmEmail } = useAuthActions();

  useEffect(() => {
    async function check() {
      const isValid = await verifyToken(token || '');
      if (isValid) {
        await confirmEmail();
        router.replace('/(welcome)/49-email-confirmed' as any);
      } else {
        router.replace('/(welcome)/51-link-expired' as any);
      }
    }
    void check();
  }, [token, verifyToken, confirmEmail]);

  return <LoadingState label="Verifying confirmation link…" />;
}
