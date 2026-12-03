import { Platform } from 'react-native';

import { useAuthStore } from '@/store/auth';
import { useCvBuilderStore } from '@/store/cv-builder';

export async function clearAccountData() {
  const photoUri = useAuthStore.getState().user?.photoUri;

  if (photoUri && Platform.OS !== 'web') {
    const { File } = await import('expo-file-system');
    const photo = new File(photoUri);
    if (photo.exists) {
      await photo.delete();
    }
  }

  useCvBuilderStore.getState().clearAllData();
  useAuthStore.getState().deleteAccount();
}
