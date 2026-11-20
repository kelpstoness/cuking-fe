import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { CatQuery } from '@/types/domain';

export const catKeys = {
  list: (query: CatQuery) => ['cats', query] as const,
  detail: (id: string) => ['cat', id] as const,
};

export function useCats(query: CatQuery = {}) {
  return useQuery({
    queryKey: catKeys.list(query),
    queryFn: () => api.cats.list(query),
    placeholderData: (previous) => previous,
  });
}

export function useCat(id: string | undefined) {
  return useQuery({
    queryKey: catKeys.detail(id ?? 'kosong'),
    queryFn: () => api.cats.get(id as string),
    enabled: Boolean(id),
  });
}
