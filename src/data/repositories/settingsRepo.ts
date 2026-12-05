import { loadLanguage, saveLanguage, type Language } from '@/store/language';

export interface SettingsRepo {
  getLanguage(): Promise<Language>;
  setLanguage(code: Language): Promise<void>;
}

export const localSettingsRepo: SettingsRepo = {
  async getLanguage() {
    return await loadLanguage();
  },
  async setLanguage(code) {
    await saveLanguage(code);
  },
};
