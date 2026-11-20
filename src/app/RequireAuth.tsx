import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-sm text-brown-muted">Memeriksa sesi</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/masuk?lanjut=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return <>{children}</>;
}
