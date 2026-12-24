import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { api } from '@/lib/api';

interface User {
  id: string;
  email: string;
  displayName: string;
}

interface AuthResponse {
  user: User;
  token?: string;
  accessToken?: string;
  refreshToken?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, displayName: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'auth_refresh_token';
const USER_KEY = 'auth_user';

function readAccessToken(response: AuthResponse): string | null {
  return response.token || response.accessToken || null;
}

async function persistSession(user: User, token: string, refreshToken?: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  if (refreshToken) {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  }
}

async function clearSession() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  initialize: async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      const userJson = await SecureStore.getItemAsync(USER_KEY);

      if (!token || !userJson) {
        set({ isLoading: false });
        return;
      }

      api.setToken(token);
      try {
        const me = await api.get<{ user: User }>('/auth/me');
        await SecureStore.setItemAsync(USER_KEY, JSON.stringify(me.user));
        set({ user: me.user, isAuthenticated: true, isLoading: false });
      } catch {
        await clearSession();
        api.setToken(null);
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
      set({ isLoading: false });
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.post<AuthResponse>('/auth/login', {
        email,
        password,
      });
      const token = readAccessToken(response);
      if (!token) {
        throw new Error('Login response did not include a token');
      }

      await persistSession(response.user, token, response.refreshToken);
      api.setToken(token);
      set({ user: response.user, isAuthenticated: true, isLoading: false });
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Login failed';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  register: async (email: string, password: string, displayName: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.post<AuthResponse>('/auth/register', {
        email,
        password,
        displayName,
      });
      const token = readAccessToken(response);
      if (!token) {
        throw new Error('Registration response did not include a token');
      }

      await persistSession(response.user, token, response.refreshToken);
      api.setToken(token);
      set({ user: response.user, isAuthenticated: true, isLoading: false });
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Registration failed';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Local logout should still succeed if the network call fails.
    }

    try {
      await clearSession();
      api.setToken(null);
      set({ user: null, isAuthenticated: false });
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  },

  clearError: () => set({ error: null }),
}));
