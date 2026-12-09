import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import aesjs from 'aes-js';
import * as SecureStore from 'expo-secure-store';
import { AppState } from 'react-native';

import { Database } from '@/types/database';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error('Missing environment variable: EXPO_PUBLIC_SUPABASE_URL');
}

if (!supabaseAnonKey) {
  throw new Error('Missing environment variable: EXPO_PUBLIC_SUPABASE_ANON_KEY');
}

const SECURE_STORE_KEY_NAME = 'supabase.encryption.key';
const ASYNC_STORAGE_PREFIX = 'supabase.auth.token.';

async function getEncryptionKey(): Promise<Uint8Array> {
  let keyStr = await SecureStore.getItemAsync(SECURE_STORE_KEY_NAME);
  if (!keyStr) {
    const randomValues = new Uint8Array(32);
    crypto.getRandomValues(randomValues);
    keyStr = Array.from(randomValues)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    await SecureStore.setItemAsync(SECURE_STORE_KEY_NAME, keyStr);
  }
  const key = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    key[i] = parseInt(keyStr.substr(i * 2, 2), 16);
  }
  return key;
}

const CustomSecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      const encryptedHex = await AsyncStorage.getItem(ASYNC_STORAGE_PREFIX + key);
      if (!encryptedHex) return null;
      const encryptionKey = await getEncryptionKey();
      const encryptedBytes = aesjs.utils.hex.toBytes(encryptedHex);
      const aesCtr = new aesjs.ModeOfOperation.ctr(encryptionKey, new aesjs.Counter(1));
      const decryptedBytes = aesCtr.decrypt(encryptedBytes);
      return aesjs.utils.utf8.fromBytes(decryptedBytes);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      const encryptionKey = await getEncryptionKey();
      const textBytes = aesjs.utils.utf8.toBytes(value);
      const aesCtr = new aesjs.ModeOfOperation.ctr(encryptionKey, new aesjs.Counter(1));
      const encryptedBytes = aesCtr.encrypt(textBytes);
      const encryptedHex = aesjs.utils.hex.fromBytes(encryptedBytes);
      await AsyncStorage.setItem(ASYNC_STORAGE_PREFIX + key, encryptedHex);
    } catch (error) {
      throw error;
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(ASYNC_STORAGE_PREFIX + key);
    } catch {
      // Ignore
    }
  },
};

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: CustomSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'implicit',
  },
});

AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    void supabase.auth.startAutoRefresh();
  } else {
    void supabase.auth.stopAutoRefresh();
  }
});
