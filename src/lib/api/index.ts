import { mockApi } from '@/mocks/mockApi';
import { liveApi } from '@/lib/api/liveApi';

export const API_MODE = (import.meta.env.VITE_API_MODE as string | undefined) ?? 'mock';

export const api = API_MODE === 'live' ? liveApi : mockApi;

export const isMockMode = API_MODE !== 'live';
