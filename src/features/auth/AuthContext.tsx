import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '@/lib/api';
import { tokenStore } from '@/lib/api/http';
import type { User } from '@/types/domain';

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: { full_name: string; email: string; password: string }) => Promise<User>;
  googleLogin: (idToken: string) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (
    payload: Partial<Pick<User, 'full_name' | 'whatsapp_number' | 'city_or_address'>>,
  ) => Promise<User>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      const hasToken = Boolean(tokenStore.get());
      if (!hasToken) {
        // Mode mock menyimpan sesi di penyimpanan mock, bukan token.
        try {
          const me = await api.auth.me();
          if (active) setUser(me);
        } catch {
          if (active) setUser(null);
        } finally {
          if (active) setLoading(false);
        }
        return;
      }
      try {
        const me = await api.auth.me();
        if (active) setUser(me);
      } catch {
        tokenStore.clear();
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    void bootstrap();
    return () => {
      active = false;
    };
  }, []);

  // Token yang ditolak API (401) membuat sesi lokal ikut berakhir, supaya
  // pengguna tidak tertahan di halaman yang terus gagal memuat data.
  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('cuking:unauthorized', onUnauthorized);
    return () => window.removeEventListener('cuking:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.auth.login(email, password);
    setUser(result.user);
    return result.user;
  }, []);

  const register = useCallback(
    async (payload: { full_name: string; email: string; password: string }) => {
      const result = await api.auth.register(payload);
      setUser(result.user);
      return result.user;
    },
    [],
  );

  const googleLogin = useCallback(async (idToken: string) => {
    const result = await api.auth.googleLogin(idToken);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } finally {
      tokenStore.clear();
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(
    async (payload: Partial<Pick<User, 'full_name' | 'whatsapp_number' | 'city_or_address'>>) => {
      const updated = await api.auth.updateProfile(payload);
      setUser(updated);
      return updated;
    },
    [],
  );

  const value = useMemo(
    () => ({ user, loading, login, register, googleLogin, logout, updateProfile }),
    [user, loading, login, register, googleLogin, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return context;
}
