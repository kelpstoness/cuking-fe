import { useAuth } from '@/features/auth/AuthContext';

/** Admin yang membuka situs publik tidak ditawari fitur pengunjung. */
export const useIsAdmin = () => useAuth().user?.role === 'admin';
