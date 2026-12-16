import { createContext, useContext } from 'react';
import type { User } from '@/types/domain';

export interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  googleLogin: (idToken: string) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (
    payload: Partial<Pick<User, 'full_name' | 'whatsapp_number' | 'city_or_address'>>,
  ) => Promise<User>;
  uploadAvatar: (file: File) => Promise<User>;
  reloadUser: () => Promise<User>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return context;
}
