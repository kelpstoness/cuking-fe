import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/features/auth/AuthContext';

export const screeningKey = (userId: string | undefined) =>
  ['screening', 'latest', userId ?? 'tamu'] as const;

/** Screening terakhir akun ini. Null berarti belum pernah screening. */
export function useScreening() {
  const { user } = useAuth();
  return useQuery({
    queryKey: screeningKey(user?.id),
    queryFn: () => api.quiz.latest(),
    enabled: Boolean(user) && user?.role !== 'admin',
    staleTime: 5 * 60_000,
  });
}
