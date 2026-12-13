import type {
  AdoptionApplication,
  AdoptionApplicationPayload,
  ApplicationStatus,
  Article,
  Cat,
  CatDraft,
  CatQuery,
  ChatMessage,
  KnowledgeDraft,
  LatestScreening,
  Menu,
  MenuDraft,
  Paginated,
  PreferenceResult,
  Promo,
  PromoDraft,
  Reservation,
  ReservationDraft,
  ReservationQuery,
  ReservationUpdate,
  SecurityLog,
  SecuritySummary,
  SentimentLabel,
  ShelterDraft,
  TicketUpdate,
  SiteSettings,
  User,
  UserDraft,
  UserPreferencePayload,
} from '@/types/domain';
import { download, request, tokenStore } from '@/lib/api/http';
import type { ApiEnvelope } from '@/types/api';
import {
  articleFromBe,
  articleStatusToBe,
  catFromBe,
  feedbackFromBe,
  knowledgeFromBe,
  menuFromBe,
  promoFromBe,
  recommendationFromBe,
  reservationFromBe,
  shelterFromBe,
  siteFromBe,
  ticketFromBe,
  userFromBe,
} from '@/lib/api/adapters';

/**
 * Pemanggilan ke cuking-be.
 *
 * Semua bentuk balasan backend diterjemahkan di `adapters.ts`, jadi komponen
 * memakai tipe domain yang sama dengan mode contoh. Nama field di file ini
 * mengikuti schema BE apa adanya.
 */

type Be = Record<string, unknown>;

/** Path aset lokal ("/media/...") ditolak validasi URL di backend, jadi dijadikan absolut. */
const absoluteUrl = (url: string | null | undefined) =>
  url ? new URL(url, window.location.origin).href : undefined;

/**
 * Kalau ada berkas, isian dikirim sebagai multipart. Larik dan objek dikirim
 * sebagai JSON, dan validator cuking-be sudah mengubah teks "true" atau "3"
 * kembali ke boolean dan angka.
 */
function withFiles(body: Be, field: string, files: (File | null | undefined)[]): Be | FormData {
  const picked = files.filter((file): file is File => Boolean(file));
  if (picked.length === 0) return body;
  const form = new FormData();
  Object.entries(body).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    form.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
  });
  picked.forEach((file) => form.append(field, file));
  return form;
}

const listOf = (payload: ApiEnvelope<Be[]>): Be[] => payload.data ?? [];

const paginated = <T>(payload: ApiEnvelope<Be[]>, map: (row: Be) => T): Paginated<T> => ({
  items: listOf(payload).map(map),
  total: payload.meta?.total ?? listOf(payload).length,
  page: payload.meta?.page ?? 1,
  per_page: payload.meta?.per_page ?? payload.meta?.limit ?? listOf(payload).length,
});

export const liveApi = {
  auth: {
    async login(email: string, password: string) {
      const payload = await request<Be>('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      const data = payload.data as Be;
      const token = String(data.token ?? '');
      tokenStore.set(token);
      return { user: userFromBe(data.user as Be), token };
    },
    /** BE tidak memberi token di sini. Akun baru harus verifikasi email dulu. */
    async register(payload_: { full_name: string; email: string; password: string }) {
      const payload = await request<Be>('/auth/register', { method: 'POST', body: payload_ });
      const data = payload.data as Be;
      return {
        user: userFromBe(data.user as Be),
        requires_verification: data.requires_verification !== false,
      };
    },
    async verifyEmail(email: string, otp: string) {
      await request<Be>('/auth/verify-email', { method: 'POST', body: { email, otp } });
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
      const payload = await request<Be>('/auth/google', {
        method: 'POST',
        body: { id_token: idToken },
      });
      const data = payload.data as Be;
      const token = String(data.token ?? '');
      tokenStore.set(token);
      return { user: userFromBe(data.user as Be), token };
    },
    async me() {
      const payload = await request<Be>('/auth/me');
      return userFromBe(payload.data as Be);
    },
    async updateProfile(
      payload_: Partial<Pick<User, 'full_name' | 'whatsapp_number' | 'city_or_address'>>,
    ) {
      const payload = await request<Be>('/users/me', { method: 'PUT', body: payload_ });
      return userFromBe(payload.data as Be);
    },
    async changePassword(oldPassword: string, newPassword: string) {
      await request<null>('/auth/change-password', {
        method: 'PUT',
        body: { old_password: oldPassword, new_password: newPassword },
      });
    },
    async uploadAvatar(file: File) {
      const body = new FormData();
      body.append('avatar', file);
      const payload = await request<Be>('/users/me/avatar', { method: 'PUT', body });
      return userFromBe(payload.data as Be);
    },
    async logout() {
      await request<null>('/auth/logout', { method: 'POST' });
      tokenStore.clear();
      return { ok: true };
    },
  },

  site: {
    async get() {
      const payload = await request<Be>('/site-settings');
      return siteFromBe(payload.data as Be);
    },
    async update(payload_: Partial<SiteSettings>) {
      const body: Be = { ...payload_ };
      if (payload_.hero_image_url) body.hero_image_urls = [payload_.hero_image_url];
      const payload = await request<Be>('/site-settings', { method: 'PUT', body });
      return siteFromBe(payload.data as Be);
    },
    async uploadHero(file: File) {
      const body = new FormData();
      body.append('images', file);
      const payload = await request<Be>('/site-settings/hero-images', { method: 'PUT', body });
      return siteFromBe(payload.data as Be);
    },
  },

  cats: {
    async list(query: CatQuery = {}) {
      const sort = query.sort === 'nama' ? 'name' : undefined;
      const payload = await request<Be[]>('/cats', {
        query: {
          search: query.q,
          status:
            query.status && query.status !== 'semua' ? catStatusToBe(query.status) : undefined,
          gender: query.gender,
          age_category: query.age_category,
          sort,
          page: query.page,
          limit: query.per_page,
        },
      });
      const result = paginated<Cat>(payload, catFromBe);
      // cuking-be belum mendukung parameter sort, jadi urutan diatur di sini.
      // Aman karena katalog memuat satu halaman sekaligus.
      if (query.sort === 'nama') {
        result.items.sort((a, b) => a.name.localeCompare(b.name, 'id'));
      } else if (query.sort === 'terbaru') {
        result.items.sort((a, b) => b.created_at.localeCompare(a.created_at));
      }
      return result;
    },
    async get(id: string) {
      const payload = await request<Be>(`/cats/${id}`);
      return catFromBe(payload.data as Be);
    },
    async create(body: CatDraft) {
      const payload = await request<Be>('/cats', {
        method: 'POST',
        body: withFiles(catDraftToBe(body), 'photos', [body.photo_file]),
      });
      return catFromBe(payload.data as Be);
    },
    async update(id: string, body: Partial<Cat>) {
      const payload = await request<Be>(`/cats/${id}`, {
        method: 'PUT',
        body: withFiles(catDraftToBe(body as CatDraft, true), 'photos', [
          (body as CatDraft).photo_file,
        ]),
      });
      return catFromBe(payload.data as Be);
    },
    async remove(id: string) {
      await request<null>(`/cats/${id}`, { method: 'DELETE' });
      return { ok: true };
    },
  },

  menus: {
    async list() {
      const payload = await request<Be[]>('/menus', { query: { limit: 100 } });
      return listOf(payload).map(menuFromBe);
    },
    async create(body: MenuDraft) {
      const payload = await request<Be>('/menus', { method: 'POST', body });
      return menuFromBe(payload.data as Be);
    },
    async update(id: string, body: Partial<Menu>) {
      const payload = await request<Be>(`/menus/${id}`, { method: 'PUT', body });
      return menuFromBe(payload.data as Be);
    },
    async remove(id: string) {
      await request<null>(`/menus/${id}`, { method: 'DELETE' });
      return { ok: true };
    },
    async template() {
      return { blob: await download('/menus/import/template'), name: 'template-menu.xlsx' };
    },
    async importFile(file: File) {
      return importSheet('/menus/import', file);
    },
  },

  promos: {
    async list(onlyActive = true) {
      const payload = await request<Be[]>('/promos', {
        query: { is_active: onlyActive ? 'true' : undefined, limit: 100 },
      });
      return listOf(payload).map(promoFromBe);
    },
    async create(body: PromoDraft, file?: File | null) {
      const payload = await request<Be>('/promos', {
        method: 'POST',
        body: withFiles(
          {
            ...body,
            image_url: undefined,
            image_urls: !file && body.image_url ? [absoluteUrl(body.image_url)] : undefined,
          },
          'images',
          [file],
        ),
      });
      return promoFromBe(payload.data as Be);
    },
    async update(id: string, body: Partial<Promo>) {
      const payload = await request<Be>(`/promos/${id}`, {
        method: 'PUT',
        body: {
          ...body,
          image_url: undefined,
          image_urls: body.image_url ? [absoluteUrl(body.image_url)] : undefined,
        },
      });
      return promoFromBe(payload.data as Be);
    },
    async remove(id: string) {
      await request<null>(`/promos/${id}`, { method: 'DELETE' });
      return { ok: true };
    },
    async template() {
      return { blob: await download('/promos/import/template'), name: 'template-promo.xlsx' };
    },
    async importFile(file: File) {
      return importSheet('/promos/import', file);
    },
  },

  articles: {
    async list() {
      const payload = await request<Be[]>('/articles', { query: { limit: 100 } });
      return listOf(payload).map(articleFromBe);
    },
    async listAll() {
      const payload = await request<Be[]>('/articles', { query: { limit: 100 } });
      return listOf(payload).map(articleFromBe);
    },
    async get(slug: string) {
      const payload = await request<Be>(`/articles/${slug}`);
      return articleFromBe(payload.data as Be);
    },
    async create(body: Partial<Article> & Pick<Article, 'title' | 'content'>, file?: File | null) {
      const payload = await request<Be>('/articles', {
        method: 'POST',
        body: withFiles(
          {
            ...body,
            cover_image_url: undefined,
            status: body.status ? articleStatusToBe(body.status) : 'Draft',
            image_urls:
              !file && body.cover_image_url ? [absoluteUrl(body.cover_image_url)] : undefined,
          },
          'images',
          [file],
        ),
      });
      return articleFromBe(payload.data as Be);
    },
    async update(id: string, body: Partial<Article>, file?: File | null) {
      const payload = await request<Be>(`/articles/${id}`, {
        method: 'PUT',
        body: withFiles(
          {
            ...body,
            cover_image_url: undefined,
            status: body.status ? articleStatusToBe(body.status) : undefined,
            image_urls:
              !file && body.cover_image_url ? [absoluteUrl(body.cover_image_url)] : undefined,
          },
          'images',
          [file],
        ),
      });
      return articleFromBe(payload.data as Be);
    },
    async remove(id: string) {
      await request<null>(`/articles/${id}`, { method: 'DELETE' });
      return { ok: true };
    },
  },

  quiz: {
    async submit(prefs: UserPreferencePayload): Promise<PreferenceResult> {
      const payload = await request<Be>('/adoptions/preferences', {
        method: 'POST',
        body: prefs,
      });
      const data = payload.data as Be;
      const preference = (data.preference ?? {}) as Be;
      const recommendations = Array.isArray(data.recommendations)
        ? (data.recommendations as Be[]).map(recommendationFromBe)
        : [];
      return {
        preference_id: String(preference.id ?? data.preference_id ?? ''),
        recommendations,
      };
    },
    /** Hasil screening terakhir dari server. Null kalau pengguna belum pernah mengisi. */
    async latest(): Promise<LatestScreening | null> {
      try {
        const payload = await request<Be>('/adoptions/recommendations/me');
        const data = payload.data as Be;
        const preference = (data.preference ?? null) as Be | null;
        const recommendations = Array.isArray(data.recommendations)
          ? (data.recommendations as Be[]).map(recommendationFromBe)
          : [];
        return {
          preferences: preference ? (preference as unknown as UserPreferencePayload) : null,
          result: { preference_id: String(preference?.id ?? ''), recommendations },
        };
      } catch (error) {
        if ((error as { status?: number }).status === 404) return null;
        throw error;
      }
    },
  },

  applications: {
    async create(body: AdoptionApplicationPayload): Promise<AdoptionApplication> {
      const payload = await request<Be>('/adoptions/tickets', {
        method: 'POST',
        body: {
          cat_id: body.recommendation_id ? undefined : body.cat_id,
          recommendation_id: body.recommendation_id,
          applicant_name: body.applicant_name,
          whatsapp_number: body.whatsapp_number,
          city_or_address: body.city_or_address,
          financial_readiness: body.financial_readiness,
          existing_cats_sterilized: body.existing_cats_sterilized,
          occupation: body.occupation,
          adoption_reason: body.adoption_reason,
          readiness_level: body.readiness_level,
          is_commitment_agreed: body.is_commitment_agreed,
          proposed_interview_date: body.proposed_interview_date,
          proposed_interview_time: body.proposed_interview_time,
        },
      });
      return ticketFromBe(payload.data as Be);
    },
    async list(status?: ApplicationStatus | 'semua'): Promise<AdoptionApplication[]> {
      const payload = await request<Be[]>('/adoptions/tickets', {
        query: { status: status && status !== 'semua' ? status : undefined, limit: 100 },
      });
      return listOf(payload).map(ticketFromBe);
    },
    async mine(): Promise<AdoptionApplication[]> {
      const payload = await request<Be[]>('/adoptions/tickets/me', { query: { limit: 50 } });
      return listOf(payload).map(ticketFromBe);
    },
    async get(id: string): Promise<AdoptionApplication> {
      const payload = await request<Be>(`/adoptions/tickets/${id}`);
      return ticketFromBe(payload.data as Be);
    },
    async updateStatus(id: string, update: TicketUpdate) {
      const clean = (value?: string) => (value && value.trim() !== '' ? value.trim() : undefined);
      const payload = await request<Be>(`/adoptions/tickets/${id}`, {
        method: 'PATCH',
        body: {
          status: update.status,
          admin_notes: clean(update.admin_notes),
          return_reason: clean(update.return_reason),
          scheduled_interview_date: clean(update.scheduled_interview_date),
          scheduled_interview_time: clean(update.scheduled_interview_time),
        },
      });
      return ticketFromBe(payload.data as Be);
    },
    async cancel(id: string) {
      const payload = await request<Be>(`/adoptions/tickets/${id}/cancel`, { method: 'PATCH' });
      return ticketFromBe(payload.data as Be);
    },
  },

  feedback: {
    async create(body: { customer_name: string; rating: number; comment?: string }) {
      const payload = await request<Be>('/feedbacks', { method: 'POST', body });
      return { id: String((payload.data as Be).id ?? '') };
    },
    async list() {
      const payload = await request<Be[]>('/feedbacks', { query: { limit: 100 } });
      return listOf(payload).map(feedbackFromBe);
    },
    async setSentiment(id: string, label: SentimentLabel) {
      await request<Be>(`/feedbacks/${id}/sentiment`, {
        method: 'PATCH',
        body: { sentiment_label: label },
      });
    },
    async analyze(id: string) {
      await request<Be>(`/feedbacks/${id}/analyze`, { method: 'POST' });
    },
    async remove(id: string) {
      await request<null>(`/feedbacks/${id}`, { method: 'DELETE' });
    },
  },

  chat: {
    async ask(_message: string, _history: ChatMessage[]): Promise<{ answer: string }> {
      // Belum ada endpoint chat di cuking-be. Panel chat disembunyikan saat live.
      throw new Error('Chat belum tersedia di mode data asli.');
    },
  },

  reservations: {
    async create(body: ReservationDraft) {
      const payload = await request<Be>('/reservations', { method: 'POST', body });
      return reservationFromBe(payload.data as Be);
    },
    async getByCode(code: string) {
      const payload = await request<Be>(`/reservations/code/${encodeURIComponent(code.trim())}`);
      return reservationFromBe(payload.data as Be);
    },
    async mine() {
      const payload = await request<Be[]>('/reservations/me', { query: { limit: 50 } });
      return listOf(payload).map(reservationFromBe);
    },
    async cancel(id: string) {
      const payload = await request<Be>(`/reservations/${id}/cancel`, { method: 'PATCH' });
      return reservationFromBe(payload.data as Be);
    },
    async list(query: ReservationQuery = {}) {
      const payload = await request<Be[]>('/reservations', {
        query: {
          status: query.status,
          reservation_date: query.reservation_date,
          search: query.search,
          page: query.page,
          limit: query.limit ?? 100,
        },
      });
      return paginated<Reservation>(payload, reservationFromBe);
    },
    async update(id: string, body: ReservationUpdate) {
      const payload = await request<Be>(`/reservations/${id}`, { method: 'PUT', body });
      return reservationFromBe(payload.data as Be);
    },
    async remove(id: string) {
      await request<null>(`/reservations/${id}`, { method: 'DELETE' });
    },
  },

  shelters: {
    async list() {
      const payload = await request<Be[]>('/shelters', { query: { limit: 100 } });
      return listOf(payload).map(shelterFromBe);
    },
    async create(body: ShelterDraft, file?: File | null) {
      const payload = await request<Be>('/shelters', {
        method: 'POST',
        body: withFiles(
          { ...body, photo_url: file ? undefined : absoluteUrl(body.photo_url) },
          'photos',
          [file],
        ),
      });
      return shelterFromBe(payload.data as Be);
    },
    async update(id: string, body: Partial<ShelterDraft>, file?: File | null) {
      const payload = await request<Be>(`/shelters/${id}`, {
        method: 'PUT',
        body: withFiles(
          { ...body, photo_url: file ? undefined : absoluteUrl(body.photo_url) },
          'photos',
          [file],
        ),
      });
      return shelterFromBe(payload.data as Be);
    },
    async remove(id: string) {
      await request<null>(`/shelters/${id}`, { method: 'DELETE' });
    },
    async template() {
      return { blob: await download('/shelters/import/template'), name: 'template-shelter.xlsx' };
    },
    async importFile(file: File) {
      return importSheet('/shelters/import', file);
    },
  },

  users: {
    async list(page = 1, limit = 10) {
      const payload = await request<Be[]>('/users', { query: { page, limit } });
      return paginated<User>(payload, userFromBe);
    },
    async create(body: UserDraft) {
      const payload = await request<Be>('/users', { method: 'POST', body });
      return userFromBe(payload.data as Be);
    },
    async update(id: string, body: Partial<UserDraft>) {
      const payload = await request<Be>(`/users/${id}`, { method: 'PUT', body });
      return userFromBe(payload.data as Be);
    },
    async remove(id: string) {
      await request<null>(`/users/${id}`, { method: 'DELETE' });
    },
  },

  knowledge: {
    async list() {
      const payload = await request<Be[]>('/rag/knowledge', { query: { limit: 100 } });
      return listOf(payload).map(knowledgeFromBe);
    },
    async create(body: KnowledgeDraft, file?: File | null) {
      const payload = await request<Be>('/rag/knowledge', {
        method: 'POST',
        body: withFiles({ ...body, content: file ? undefined : body.content }, 'file', [file]),
      });
      return knowledgeFromBe(payload.data as Be);
    },
    async update(id: string, body: Partial<KnowledgeDraft>, file?: File | null) {
      const payload = await request<Be>(`/rag/knowledge/${id}`, {
        method: 'PUT',
        body: withFiles({ ...body, content: file ? undefined : body.content }, 'file', [file]),
      });
      return knowledgeFromBe(payload.data as Be);
    },
    async remove(id: string) {
      await request<null>(`/rag/knowledge/${id}`, { method: 'DELETE' });
    },
  },

  security: {
    async logs(query: { event?: string; ip?: string } = {}) {
      const payload = await request<Be[]>('/security/logs', { query });
      return listOf(payload) as unknown as SecurityLog[];
    },
    async summary() {
      const payload = await request<SecuritySummary>('/security/summary');
      return payload.data;
    },
  },
};

async function importSheet(path: string, file: File) {
  const body = new FormData();
  body.append('file', file);
  const payload = await request<Be>(path, { method: 'POST', body });
  return { imported_count: Number((payload.data as Be).imported_count ?? 0) };
}

const catStatusToBe = (status: Cat['status']) => {
  if (status === 'Hanya di Kafe') return 'Tidak Tersedia';
  return status;
};

const tagged = (draft: CatDraft, tag: string) =>
  draft.personality_tags.includes(tag) ? 'Ya' : 'Tidak';

/**
 * Form admin memakai umur dalam bulan dan catatan kesehatan. Backend memakai
 * tahun lahir dan care_needs, jadi nilainya diturunkan di sini.
 */
function catDraftToBe(draft: CatDraft, partial = false): Be {
  const body: Be = {
    name: draft.name,
    shelter_id: draft.shelter_id || null,
    gender: draft.gender,
    status: catStatusToBe(draft.status),
    story: draft.story ?? undefined,
    care_needs: draft.health_notes ?? draft.care_needs ?? undefined,
    is_simulated: draft.is_simulated,
    energy_level:
      draft.energy_level ??
      (draft.energy_score != null && draft.energy_score >= 4 ? 'Tinggi' : 'Rendah'),
    friendliness_score:
      draft.friendliness_score ??
      (draft.sociability_score != null ? Math.round(draft.sociability_score) : 3),
    compatible_with_kids: draft.compatible_with_kids ?? tagged(draft, 'Ramah anak'),
    compatible_with_cats: draft.compatible_with_cats ?? tagged(draft, 'Bisa dengan kucing lain'),
    requires_cat_companion: draft.requires_cat_companion ?? tagged(draft, 'Butuh teman kucing'),
    needs_regular_play: draft.needs_regular_play ?? tagged(draft, 'Suka bermain'),
    req_experience:
      draft.req_experience ??
      (draft.personality_tags.includes('Cocok pemula') ? 'Pemula' : 'Berpengalaman'),
    is_in_cafe: draft.is_in_cafe ?? undefined,
    age_category: draft.age_category,
    weight_kg: draft.weight_kg ?? undefined,
    photo_url: draft.photo_file ? undefined : absoluteUrl(draft.photo_url),
  };

  if (draft.birth_year !== undefined) {
    body.birth_year = draft.birth_year;
  } else if (draft.age_months != null) {
    body.birth_year = new Date().getFullYear() - Math.floor(draft.age_months / 12);
  }

  if (partial) {
    Object.keys(body).forEach((key) => {
      if (body[key] === undefined) delete body[key];
    });
  }
  return body;
}
