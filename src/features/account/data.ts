import { Platform } from 'react-native';

import { useAuthStore } from '@/store/auth';
import { useCvBuilderStore } from '@/store/cv-builder';

export async function clearAccountData() {
  const photoUri = useAuthStore.getState().user?.photoUri;

  if (photoUri && Platform.OS !== 'web') {
    const FileSystem = await import('expo-file-system/legacy');
    const info = await FileSystem.getInfoAsync(photoUri);
    if (info.exists) {
      await FileSystem.deleteAsync(photoUri);
    }
  }

  useCvBuilderStore.getState().clearAllData();
  useAuthStore.getState().deleteAccount();
}
