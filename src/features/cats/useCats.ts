import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Cat, CatQuery, Paginated } from '@/types/domain';

export const catKeys = {
  list: (query: CatQuery) => ['cats', query] as const,
  detail: (id: string) => ['cat', id] as const,
};

export function useCats(query: CatQuery = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: catKeys.list(query),
    queryFn: () => api.cats.list(query),
    placeholderData: (previous) => previous,
    enabled: options.enabled,
  });
}

export function useCat(id: string | undefined) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: catKeys.detail(id ?? 'kosong'),
    queryFn: () => api.cats.get(id as string),
    enabled: Boolean(id),
    // Profil tampil dari data kartu dulu, jadi transisi tidak terputus layar memuat.
    placeholderData: () => {
      for (const [, list] of queryClient.getQueriesData<Paginated<Cat>>({ queryKey: ['cats'] })) {
        const found = list?.items.find(
          (item) => item.id === id || (Boolean(id) && item.cat_code?.toUpperCase() === id),
        );
        if (found) return found;
      }
      return undefined;
    },
  });
}
