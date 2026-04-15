import { create } from 'zustand';
import { apiClient } from '../api/client';
import { storage } from '../services/storage';
import { ApiResponse } from '../types/api';
import { AuthTokens, User } from '../types/user';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  clearError: () => void;
}


export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  loadFromStorage: async () => {
    set({ isLoading: true });
    try {
      const tokens = await storage.getTokens();
      const user = await storage.getData<User>('user_data');
      if (tokens && user) {
        set({ tokens, user, isAuthenticated: true });
      }
    } catch (e) {
      console.error('[AuthStore] Error loading from storage', e);
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const loginData = {
        ...credentials,
        username: credentials.username.toLowerCase(),
      };
      const response = await apiClient.post<ApiResponse<{ user: User; token: string; refreshToken: string }>>('/api/v1/users/login', loginData);

      const { user: apiUser, token, refreshToken } = response.data.data;

      const user: User = {
        id: apiUser._id || apiUser.id,
        username: apiUser.username,
        email: apiUser.email,
        avatar: apiUser.avatar?.url || 'https://i.pravatar.cc/150',
        createdAt: apiUser.createdAt,
      };


      const tokens: AuthTokens = {
        accessToken: token,
        refreshToken,
        expiresAt: Date.now() + 3600000, // 1 hour mock
      };

      await storage.saveTokens(tokens);
      await storage.saveData('user_data', user);
      await storage.saveUserId(user.id);

      set({ user, tokens, isAuthenticated: true });
    } catch (e: any) {
      set({ error: e.response?.data?.message || 'Login failed' });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const { username, email, password } = data;
      await apiClient.post('/api/v1/users/register', {
        username: username.toLowerCase(),
        email,
        password,
        role: "USER"
      });

      // Auto-login after register
      await get().login({
        username: username.toLowerCase(),
        password,
      });

    } catch (e: any) {
      set({ error: e.response?.data?.message || 'Registration failed' });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/api/v1/users/logout');
    } catch (e) {
      // Ignore logout errors
    } finally {
      await storage.clearTokens();
      await storage.removeData('user_data');
      set({ user: null, tokens: null, isAuthenticated: false });
    }
  },

  updateProfile: async (data) => {
    try {
      // Bypassing the broken mock endpoint so it saves locally immediately
      const updatedUser = { ...get().user, ...data } as User;
      await storage.saveData('user_data', updatedUser);
      set({ user: updatedUser });
    } catch (e: any) {
      set({ error: 'Update failed' });
      console.error('[AuthStore] Profile update failed', e);
    }
  },
  clearError: () => set({ error: null }),
}));

