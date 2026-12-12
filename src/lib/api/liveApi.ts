import type {
  AdoptionApplication,
  Article,
  CatDraft,
  MenuDraft,
  PromoDraft,
  Cat,
  CatQuery,
  ChatMessage,
  Knowledge,
  KnowledgeDraft,
  Menu,
  Paginated,
  PreferenceResult,
  Promo,
  Reservation,
  ReservationDraft,
  ReservationQuery,
  ReservationUpdate,
  SecurityLog,
  SecuritySummary,
  Shelter,
  ShelterDraft,
  SiteSettings,
  User,
  UserDraft,
} from '@/types/domain';
import type { AdoptionApplicationPayload, UserPreferencePayload } from '@/types/domain';
import { download, request, tokenStore } from '@/lib/api/http';
import type { ApiEnvelope } from '@/types/api';

/**
 * Pemanggilan ke cuking-be.
 *
 * auth, reservations, shelters, users, knowledge, dan security mengikuti route
 * cuking-be. cats, quiz, applications, articles, dan chat masih memakai usulan
 * kontrak lama dan belum cocok dengan BE, jadi bagian itu hanya jalan di mode mock.
 */

const paginated = <T>(payload: ApiEnvelope<T[]>): Paginated<T> => ({
  items: payload.data,
  total: payload.meta?.total ?? payload.data.length,
  page: payload.meta?.page ?? 1,
  per_page: payload.meta?.per_page ?? payload.meta?.limit ?? payload.data.length,
});

export const liveApi = {
  auth: {
    async login(email: string, password: string) {
      const payload = await request<{ user: User; token: string }>('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      tokenStore.set(payload.data.token);
      return payload.data;
    },
    /** BE tidak memberi token di sini. Akun baru harus verifikasi email dulu. */
    async register(payload_: { full_name: string; email: string; password: string }) {
      const payload = await request<{ user: User; requires_verification: boolean }>(
        '/auth/register',
        { method: 'POST', body: payload_ },
      );
      return payload.data;
    },
    async verifyEmail(email: string, otp: string) {
      await request<User>('/auth/verify-email', { method: 'POST', body: { email, otp } });
    },
    async resendVerification(email: string) {
      await request<null>('/auth/resend-verification', { method: 'POST', body: { email } });
    },
    async forgotPassword(email: string) {
      await request<null>('/auth/forgot-password', { method: 'POST', body: { email } });
    },
    async resetPassword(email: string, otp: string, newPassword: string) {
      await request<null>('/auth/reset-password', {
        method: 'POST',
        body: { email, otp, new_password: newPassword },
      });
    },
    async googleLogin(idToken: string) {
      const payload = await request<{ user: User; token: string }>('/auth/google', {
        method: 'POST',
        body: { id_token: idToken },
      });
      tokenStore.set(payload.data.token);
      return payload.data;
    },
    async me() {
      const payload = await request<User>('/auth/me');
      return payload.data;
    },
    async updateProfile(
      payload_: Partial<Pick<User, 'full_name' | 'whatsapp_number' | 'city_or_address'>>,
    ) {
      const payload = await request<User>('/users/me', { method: 'PUT', body: payload_ });
      return payload.data;
    },
    async logout() {
      await request<null>('/auth/logout', { method: 'POST' });
      tokenStore.clear();
      return { ok: true };
    },
  },

  site: {
    async get() {
      const payload = await request<SiteSettings>('/site-settings');
      return payload.data;
    },
    async update(payload_: Partial<SiteSettings>) {
      const payload = await request<SiteSettings>('/site-settings', {
        method: 'PUT',
        body: payload_,
      });
      return payload.data;
    },
  },

  cats: {
    async list(query: CatQuery = {}) {
      const payload = await request<Cat[]>('/cats', {
        query: query as Record<string, string | number | undefined>,
      });
      return paginated(payload);
    },
    async get(id: string) {
      const payload = await request<Cat>(`/cats/${id}`);
      return payload.data;
    },
    async create(body: CatDraft) {
      const payload = await request<Cat>('/cats', { method: 'POST', body });
      return payload.data;
    },
    async update(id: string, body: Partial<Cat>) {
      const payload = await request<Cat>(`/cats/${id}`, { method: 'PUT', body });
      return payload.data;
    },
    async remove(id: string) {
      await request<null>(`/cats/${id}`, { method: 'DELETE' });
      return { ok: true };
    },
  },

  menus: {
    async list() {
      const payload = await request<Menu[]>('/menus');
      return payload.data;
    },
    async create(body: MenuDraft) {
      const payload = await request<Menu>('/menus', { method: 'POST', body });
      return payload.data;
    },
    async update(id: string, body: Partial<Menu>) {
      const payload = await request<Menu>(`/menus/${id}`, { method: 'PUT', body });
      return payload.data;
    },
    async remove(id: string) {
      await request<null>(`/menus/${id}`, { method: 'DELETE' });
      return { ok: true };
    },
  },

  promos: {
    async list(onlyActive = true) {
      const payload = await request<Promo[]>('/promos', {
        query: onlyActive ? { active: 1 } : undefined,
      });
      return payload.data;
    },
    async create(body: PromoDraft) {
      const payload = await request<Promo>('/promos', { method: 'POST', body });
      return payload.data;
    },
    async update(id: string, body: Partial<Promo>) {
      const payload = await request<Promo>(`/promos/${id}`, { method: 'PUT', body });
      return payload.data;
    },
    async remove(id: string) {
      await request<null>(`/promos/${id}`, { method: 'DELETE' });
      return { ok: true };
    },
  },

  articles: {
    async list() {
      const payload = await request<Article[]>('/articles', { query: { status: 'Terbit' } });
      return payload.data;
    },
    async listAll() {
      const payload = await request<Article[]>('/articles');
      return payload.data;
    },
    async get(slug: string) {
      const payload = await request<Article>(`/articles/${slug}`);
      return payload.data;
    },
    async create(body: Partial<Article> & Pick<Article, 'title' | 'content'>) {
      const payload = await request<Article>('/articles', { method: 'POST', body });
      return payload.data;
    },
    async update(id: string, body: Partial<Article>) {
      const payload = await request<Article>(`/articles/${id}`, { method: 'PUT', body });
      return payload.data;
    },
    async remove(id: string) {
      await request<null>(`/articles/${id}`, { method: 'DELETE' });
      return { ok: true };
    },
  },

  quiz: {
    async submit(prefs: UserPreferencePayload) {
      const payload = await request<PreferenceResult>('/recommendations', {
        method: 'POST',
        body: prefs,
      });
      return payload.data;
    },
  },

  applications: {
    async create(body: AdoptionApplicationPayload) {
      const payload = await request<AdoptionApplication>('/adoption-applications', {
        method: 'POST',
        body,
      });
      return payload.data;
    },
    async list(status?: string) {
      const payload = await request<AdoptionApplication[]>('/adoption-applications', {
        query: status && status !== 'semua' ? { status } : undefined,
      });
      return payload.data;
    },
    async mine() {
      const payload = await request<AdoptionApplication[]>('/adoption-applications/mine');
      return payload.data;
    },
    async get(id: string) {
      const payload = await request<AdoptionApplication>(`/adoption-applications/${id}`);
      return payload.data;
    },
    async updateStatus(id: string, status: string, notes?: string) {
      const payload = await request<AdoptionApplication>(`/adoption-applications/${id}/status`, {
        method: 'PATCH',
        body: { status, admin_notes: notes },
      });
      return payload.data;
    },
  },

  feedback: {
    async create(body: { customer_name: string; rating: number; comment?: string }) {
      const payload = await request<{ id: string }>('/feedbacks', { method: 'POST', body });
      return payload.data;
    },
    async list() {
      const payload = await request<never[]>('/feedbacks');
      return payload.data;
    },
  },

  chat: {
    async ask(message: string, history: ChatMessage[]) {
      const payload = await request<{ answer: string }>('/chat', {
        method: 'POST',
        body: { message, history },
      });
      return payload.data;
    },
  },

  reservations: {
    async create(body: ReservationDraft) {
      const payload = await request<Reservation>('/reservations', { method: 'POST', body });
      return payload.data;
    },
    async getByCode(code: string) {
      const payload = await request<Reservation>(
        `/reservations/code/${encodeURIComponent(code.trim())}`,
      );
      return payload.data;
    },
    async mine() {
      const payload = await request<Reservation[]>('/reservations/me', { query: { limit: 50 } });
      return payload.data;
    },
    async cancel(id: string) {
      const payload = await request<Reservation>(`/reservations/${id}/cancel`, {
        method: 'PATCH',
      });
      return payload.data;
    },
    async list(query: ReservationQuery = {}) {
      const payload = await request<Reservation[]>('/reservations', {
        query: query as Record<string, string | number | undefined>,
      });
      return paginated(payload);
    },
    async update(id: string, body: ReservationUpdate) {
      const payload = await request<Reservation>(`/reservations/${id}`, { method: 'PUT', body });
      return payload.data;
    },
    async remove(id: string) {
      await request<null>(`/reservations/${id}`, { method: 'DELETE' });
    },
  },

  shelters: {
    async list() {
      const payload = await request<Shelter[]>('/shelters', { query: { limit: 100 } });
      return payload.data;
    },
    async create(body: ShelterDraft) {
      const payload = await request<Shelter>('/shelters', { method: 'POST', body });
      return payload.data;
    },
    async update(id: string, body: Partial<ShelterDraft>) {
      const payload = await request<Shelter>(`/shelters/${id}`, { method: 'PUT', body });
      return payload.data;
    },
    async remove(id: string) {
      await request<null>(`/shelters/${id}`, { method: 'DELETE' });
    },
    async template() {
      return { blob: await download('/shelters/import/template'), name: 'template-shelter.xlsx' };
    },
    async importFile(file: File) {
      const body = new FormData();
      body.append('file', file);
      const payload = await request<{ imported_count: number }>('/shelters/import', {
        method: 'POST',
        body,
      });
      return payload.data;
    },
  },

  users: {
    async list(page = 1, limit = 10) {
      const payload = await request<User[]>('/users', { query: { page, limit } });
      return paginated(payload);
    },
    async create(body: UserDraft) {
      const payload = await request<User>('/users', { method: 'POST', body });
      return payload.data;
    },
    async update(id: string, body: Partial<UserDraft>) {
      const payload = await request<User>(`/users/${id}`, { method: 'PUT', body });
      return payload.data;
    },
    async remove(id: string) {
      await request<null>(`/users/${id}`, { method: 'DELETE' });
    },
  },

  knowledge: {
    async list() {
      const payload = await request<Knowledge[]>('/rag/knowledge', { query: { limit: 100 } });
      return payload.data;
    },
    async create(body: KnowledgeDraft) {
      const payload = await request<Knowledge>('/rag/knowledge', { method: 'POST', body });
      return payload.data;
    },
    async update(id: string, body: Partial<KnowledgeDraft>) {
      const payload = await request<Knowledge>(`/rag/knowledge/${id}`, { method: 'PUT', body });
      return payload.data;
    },
    async remove(id: string) {
      await request<null>(`/rag/knowledge/${id}`, { method: 'DELETE' });
    },
  },

  security: {
    async logs(query: { event?: string; ip?: string } = {}) {
      const payload = await request<SecurityLog[]>('/security/logs', { query });
      return payload.data;
    },
    async summary() {
      const payload = await request<SecuritySummary>('/security/summary');
      return payload.data;
    },
  },
};
