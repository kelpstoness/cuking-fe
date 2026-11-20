import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const articleKeys = {
  list: ['articles'] as const,
  all: ['articles', 'all'] as const,
  detail: (slug: string) => ['article', slug] as const,
};

export function useArticles() {
  return useQuery({ queryKey: articleKeys.list, queryFn: () => api.articles.list() });
}

export function useArticle(slug: string | undefined) {
  return useQuery({
    queryKey: articleKeys.detail(slug ?? 'kosong'),
    queryFn: () => api.articles.get(slug as string),
    enabled: Boolean(slug),
  });
}
