import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { useColorScheme } from 'react-native';
import { Colors } from './colors';

export type ThemeMode = 'system' | 'light' | 'dark';

type ThemeState = {
  themeMode: ThemeMode;
};

export const useThemeStore = create<ThemeState>()(() => ({
  themeMode: 'system',
}));

export async function loadThemeMode(): Promise<ThemeMode> {
  try {
    const saved = await AsyncStorage.getItem('@cv-builder/theme-mode');
    if (saved === 'system' || saved === 'light' || saved === 'dark') {
      useThemeStore.setState({ themeMode: saved });
      return saved;
    }
  } catch {}
  return 'system';
}

export async function setThemeMode(themeMode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem('@cv-builder/theme-mode', themeMode);
  } catch {}
  useThemeStore.setState({ themeMode });
}

export function useTheme() {
  const themeMode = useThemeStore((state) => state.themeMode);
  const systemColorScheme = useColorScheme();

  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark');

  const colors = isDark ? Colors.dark : Colors.light;

  return {
    themeMode,
    setThemeMode,
    isDark,
    colors,
  };
}
