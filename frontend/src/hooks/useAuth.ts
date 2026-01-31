import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import api from '@/services/api';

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
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (phone: string) => {
        set({ isLoading: true });
        try {
          const { user, token } = await api.auth.login(phone);
          localStorage.setItem('splitz_token', token);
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
          localStorage.setItem('splitz_token', token);
          set({ user, token, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        localStorage.removeItem('splitz_token');
        set({ user: null, token: null, isAuthenticated: false });
      },

      refreshUser: async () => {
        const token = localStorage.getItem('splitz_token');
        if (!token) {
          set({ isAuthenticated: false });
          return;
        }
        
        try {
          const user = await api.users.getMe();
          set({ user, token, isAuthenticated: true });
        } catch {
          localStorage.removeItem('splitz_token');
          set({ user: null, token: null, isAuthenticated: false });
        }
      },

      setUser: (user: User) => set({ user }),
    }),
    {
      name: 'splitz-auth',
      partialize: (state) => ({ token: state.token }),
    }
  )
);

export default useAuthStore;
