import { create } from 'zustand';
import { storage } from '../services/storage';

interface PreferencesState {
  searchHistory: string[];
  lastNotificationTime: number | null;
  onboardingComplete: boolean;
  isDarkMode: boolean;
  addSearchQuery: (query: string) => void;
  clearSearchHistory: () => void;
  setOnboardingComplete: (complete: boolean) => void;
  toggleDarkMode: () => void;
  loadPreferences: () => Promise<void>;
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  searchHistory: [],
  lastNotificationTime: null,
  onboardingComplete: false,
  isDarkMode: false,

  loadPreferences: async () => {
    const prefs = await storage.getUserPrefs();
    if (prefs) {
      set({ ...prefs });
    }
  },

  addSearchQuery: (query: string) => {
    const history = [query, ...get().searchHistory.filter(q => q !== query)].slice(0, 10);
    set({ searchHistory: history });
    storage.saveUserPrefs({ ...get(), searchHistory: history });
  },

  clearSearchHistory: () => {
    set({ searchHistory: [] });
    storage.saveUserPrefs({ ...get(), searchHistory: [] });
  },

  setOnboardingComplete: (complete: boolean) => {
    set({ onboardingComplete: complete });
    storage.saveUserPrefs({ ...get(), onboardingComplete: complete });
  },

  toggleDarkMode: () => {
    const newVal = !get().isDarkMode;
    set({ isDarkMode: newVal });
    storage.saveUserPrefs({ ...get(), isDarkMode: newVal });
  },
}));
