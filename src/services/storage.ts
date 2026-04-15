import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthTokens } from '../types/user';

const TOKENS_KEY = 'auth_tokens';
const USER_ID_KEY = 'user_id';
const BOOKMARKS_KEY = 'bookmarks';
const COURSES_CACHE_KEY = 'courses_cache';
const USER_PREFS_KEY = 'user_prefs';

export const storage = {
  // Tokens
  async saveTokens(tokens: AuthTokens) {
    try {
      await SecureStore.setItemAsync(TOKENS_KEY, JSON.stringify(tokens));
    } catch (e) {
      if (__DEV__) console.error('[Storage] Error saving tokens', e);
    }
  },

  async getTokens(): Promise<AuthTokens | null> {
    try {
      const tokens = await SecureStore.getItemAsync(TOKENS_KEY);
      return tokens ? JSON.parse(tokens) : null;
    } catch (e) {
      if (__DEV__) console.error('[Storage] Error getting tokens', e);
      return null;
    }
  },

  async clearTokens() {
    try {
      await SecureStore.deleteItemAsync(TOKENS_KEY);
    } catch (e) {
      if (__DEV__) console.error('[Storage] Error clearing tokens', e);
    }
  },

  // User ID
  async saveUserId(id: string) {
    try {
      if (!id) return;
      await SecureStore.setItemAsync(USER_ID_KEY, String(id));
    } catch (e) {

      if (__DEV__) console.error('[Storage] Error saving user id', e);
    }
  },

  async getUserId(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(USER_ID_KEY);
    } catch (e) {
      if (__DEV__) console.error('[Storage] Error getting user id', e);
      return null;
    }
  },

  // Bookmarks
  async saveBookmarks(ids: string[]) {
    await this.saveData(BOOKMARKS_KEY, ids);
  },

  async getBookmarks(): Promise<string[]> {
    return (await this.getData<string[]>(BOOKMARKS_KEY)) || [];
  },

  // Courses Cache
  async saveCourses(courses: any[]) {
    await this.saveData(COURSES_CACHE_KEY, {
      data: courses,
      timestamp: Date.now(),
    });
  },

  async getCourses(): Promise<{ data: any[]; timestamp: number } | null> {
    return await this.getData<{ data: any[]; timestamp: number }>(COURSES_CACHE_KEY);
  },

  // User Prefs
  async saveUserPrefs(prefs: any) {
    await this.saveData(USER_PREFS_KEY, prefs);
  },

  async getUserPrefs(): Promise<any | null> {
    return await this.getData<any>(USER_PREFS_KEY);
  },

  // Base methods
  async saveData(key: string, value: any) {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      if (__DEV__) console.error(`[Storage] Error saving ${key}`, e);
    }
  },

  async getData<T>(key: string): Promise<T | null> {
    try {
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      if (__DEV__) console.error(`[Storage] Error getting ${key}`, e);
      return null;
    }
  },

  async removeData(key: string) {
    try {
      await AsyncStorage.removeItem(key);
    } catch (e) {
      if (__DEV__) console.error(`[Storage] Error removing ${key}`, e);
    }
  }
};
