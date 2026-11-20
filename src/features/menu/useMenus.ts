import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const menuKeys = { list: ['menus'] as const };

export function useMenus() {
  return useQuery({ queryKey: menuKeys.list, queryFn: () => api.menus.list() });
}
