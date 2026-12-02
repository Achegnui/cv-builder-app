import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'English' | 'Français';

const LANGUAGE_STORAGE_KEY = '@cv-builder/language';

export async function loadLanguage(): Promise<Language> {
  const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);

  return savedLanguage === 'Français' || savedLanguage === 'English'
    ? savedLanguage
    : 'English';
}

export async function saveLanguage(language: Language): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
}
