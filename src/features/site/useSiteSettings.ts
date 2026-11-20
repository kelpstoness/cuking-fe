import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const siteSettingsKey = ['site-settings'] as const;

export function useSiteSettings() {
  return useQuery({
    queryKey: siteSettingsKey,
    queryFn: () => api.site.get(),
    staleTime: 5 * 60 * 1000,
  });
}
