import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import type { Language } from '@/localization/messages';

export type { Language } from '@/localization/messages';

const LANGUAGE_STORAGE_KEY = '@cv-builder/language';

type LanguageState = {
  language: Language;
};

export const useLanguageStore = create<LanguageState>()(() => ({
  language: 'English',
}));

export async function loadLanguage(): Promise<Language> {
  const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);

  const language =
    savedLanguage === 'Français' || savedLanguage === 'English' ? savedLanguage : 'English';
  useLanguageStore.setState({ language });
  return language;
}

export async function saveLanguage(language: Language): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  useLanguageStore.setState({ language });
}
