import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '../types';
import api from '../services/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Actions
  login: (phone: string) => Promise<void>;
  register: (data: { phone: string; username: string; displayName: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  isAuthenticated: false,

  loadStoredAuth: async () => {
    try {
      const token = await AsyncStorage.getItem('splitz_token');
      if (token) {
        set({ token, isAuthenticated: true });
        await get().refreshUser();
      }
    } catch (error) {
      console.error('Failed to load auth:', error);
    }
  },

  login: async (phone: string) => {
    set({ isLoading: true });
    try {
      const { user, token } = await api.auth.login(phone);
      await AsyncStorage.setItem('splitz_token', token);
      set({ user, token, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const { user, token } = await api.auth.register(data);
      await AsyncStorage.setItem('splitz_token', token);
      set({ user, token, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('splitz_token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  refreshUser: async () => {
    try {
      const user = await api.users.getMe();
      set({ user });
    } catch (error) {
      await AsyncStorage.removeItem('splitz_token');
      set({ user: null, token: null, isAuthenticated: false });
    }
  },
}));

export default useAuthStore;
