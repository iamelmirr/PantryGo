import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../lib/api';
import toast from 'react-hot-toast';

export interface User {
  id: string;
  email: string;
  createdAt: string;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  diet: 'NO_PREFERENCE' | 'VEGETARIAN' | 'VEGAN' | 'LOW_CARB' | 'HIGH_PROTEIN' | 'HALAL' | 'GLUTEN_FREE';
  allergens: string[];
  maxTimeMin: number;
  skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  language: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: true,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        try {
          const response = await api.post('/auth/login', { email, password });
          const { user, token } = response.data;

          set({
            user,
            token,
            isAuthenticated: true,
          });

          // Set token for future requests
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          toast.success('Uspješno ste se prijavili!');
        } catch (error: any) {
          const message = error.response?.data?.message || 'Greška pri prijavi';
          toast.error(message);
          throw error;
        }
      },

      register: async (email: string, password: string) => {
        try {
          const response = await api.post('/auth/register', { email, password });
          const { user, token } = response.data;

          set({
            user,
            token,
            isAuthenticated: true,
          });

          // Set token for future requests
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          toast.success('Dobrodošli u PantryGo!');
        } catch (error: any) {
          const message = error.response?.data?.message || 'Greška pri registraciji';
          toast.error(message);
          throw error;
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });

        // Clear token from API
        delete api.defaults.headers.common['Authorization'];
        
        toast.success('Uspješno ste se odjavili');
      },

      updateUser: (user: User) => {
        set({ user });
      },

      initializeAuth: () => {
        const { token } = get();
        
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          set({ isAuthenticated: true });
        }
        
        set({ isLoading: false });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);