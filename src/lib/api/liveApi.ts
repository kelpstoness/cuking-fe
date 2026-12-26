import { SECURITY_LOG_LIMIT } from '@/lib/api/limits';
import type {
  AdoptionApplication,
  AdoptionApplicationPayload,
  AdoptionFormOptions,
  ApplicationStatus,
  FeedbackSummary,
  ScreeningReview,
  ScreeningReviewQuery,
  ScreeningReviewSummary,
  Article,
  Cat,
  CatDraft,
  CatQuery,
  ChatReply,
  DashboardSummary,
  KnowledgeDraft,
  FaqDraft,
  LatestScreening,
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
  WhatsAppStatus,
} from '@/types/domain';
import { download, postChat, request, tokenStore } from '@/lib/api/http';
import { ApiError } from '@/types/api';
import type { ApiEnvelope } from '@/types/api';
import {
  articleFromBe,
  articleStatusToBe,
  catFromBe,
  feedbackFromBe,
  healthFromBe,
  screeningReviewFromBe,
  knowledgeFromBe,
  faqFromBe,
  chatReplyFromBe,
  menuFromBe,
  promoFromBe,
  recommendationFromBe,
  reservationFromBe,
  shelterFromBe,
  siteFromBe,
  ticketFromBe,
  userFromBe,
} from '@/lib/api/adapters';

/** Pemanggilan ke cuking-be. Nama field ikut schema BE, bentuk balasan diterjemahkan di adapters.ts. */

type Be = Record<string, unknown>;

/** Path aset lokal ("/media/...") ditolak validasi URL di backend, jadi dijadikan absolut. */
const absoluteUrl = (url: string | null | undefined) =>
  url ? new URL(url, window.location.origin).href : undefined;

/** Ada berkas: multipart. Larik dan objek: JSON. Validator BE mengubah "true" dan "3" kembali ke boolean dan angka. */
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

/** Tanpa image_url, foto yang tersimpan tidak disentuh. Null mengosongkannya. */
const menuToBe = (
  { image_url, variants, price, ...body }: Partial<MenuDraft>,
  file?: File | null,
): Be => ({
  ...body,
  ...(price === undefined ? {} : { price }),
  ...(variants === undefined
    ? {}
    : { variants: variants.map((v) => ({ label: v.label.trim(), price: v.price })) }),
  image_urls:
    file || image_url === undefined ? undefined : image_url ? [absoluteUrl(image_url)] : [],
});

const listOf = (payload: ApiEnvelope<Be[]>): Be[] => payload.data ?? [];

/** Ambil semua halaman; cuking-be membatasi 100 baris per permintaan. */
async function listAll(
  path: string,
  query: Record<string, string | number | undefined> = {},
): Promise<Be[]> {
  const rows: Be[] = [];
  for (let page = 1; page <= 50; page += 1) {
    const payload = await request<Be[]>(path, { query: { ...query, page, limit: 100 } });
    const batch = listOf(payload);
    rows.push(...batch);
    const total = Number(payload.meta?.total ?? rows.length);
    if (batch.length < 100 || rows.length >= total) break;
  }
  return rows;
}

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
    /** Untuk akun Google yang belum punya kata sandi. */
    async setPassword(newPassword: string) {
      await request<null>('/auth/set-password', {
        method: 'POST',
        body: { new_password: newPassword },
      });
    },
    async linkGoogle(idToken: string) {
      const payload = await request<Be>('/auth/google/link', {
        method: 'POST',
        body: { id_token: idToken },
      });
      return userFromBe(payload.data as Be);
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
      // Larik kosong mengosongkan gambar hero di cuking-be. Tanpa kunci, gambar lama tetap.
      if ('hero_image_url' in payload_) {
        body.hero_image_urls = payload_.hero_image_url ? [payload_.hero_image_url] : [];
      }
      if ('cat_area_htm_promos' in payload_ && Array.isArray(payload_.cat_area_htm_promos)) {
        body.cat_area_htm_promos = payload_.cat_area_htm_promos.map((item) => ({
          title: item.title,
          htm_quantity: item.htm_quantity,
          price: item.price,
          note: item.note,
          items: (item.items ?? []).map((entry) => ({
            menu_id: entry.menu_id,
            variant_label: entry.variant_label ?? null,
            quantity: entry.quantity,
          })),
          choice_groups: (item.choice_groups ?? []).map((group) => ({
            label: group.label,
            pick_count: group.pick_count,
            options: (group.options ?? []).map((opt) => ({
              menu_id: opt.menu_id,
              variant_label: opt.variant_label ?? null,
            })),
          })),
        }));
      }
      if ('cat_area_rules' in payload_ && Array.isArray(payload_.cat_area_rules)) {
        body.cat_area_rules = payload_.cat_area_rules.map((rule) => ({
          title: rule.title,
          description: rule.description ?? null,
        }));
      }
      const payload = await request<Be>('/site-settings', { method: 'PUT', body });
      return siteFromBe(payload.data as Be);
    },
    async uploadHero(file: File) {
      const body = new FormData();
      body.append('images', file);
      const payload = await request<Be>('/site-settings/hero-images', { method: 'PUT', body });
      return siteFromBe(payload.data as Be);
    },
    async uploadLogo(file: File) {
      const body = new FormData();
      body.append('logo', file);
      const payload = await request<Be>('/site-settings/logo', { method: 'PUT', body });
      return siteFromBe(payload.data as Be);
    },
  },

  cats: {
    async list(query: CatQuery = {}): Promise<Paginated<Cat>> {
      const filters = {
        search: query.q,
        status: query.status && query.status !== 'semua' ? catStatusToBe(query.status) : undefined,
        gender: query.gender,
        age_category: query.age_category,
        is_in_cafe: query.is_in_cafe,
        shelter_id: query.shelter_id,
        // Kucing wafat disembunyikan cuking-be secara bawaan. Admin tetap perlu melihatnya.
        include_deceased: query.include_deceased ? 'true' : undefined,
        sort_by:
          query.sort === 'nama' ? 'name' : query.sort === 'terbaru' ? 'created_at' : undefined,
        sort_order: query.sort === 'terbaru' ? 'desc' : query.sort === 'nama' ? 'asc' : undefined,
      };
      const perPage = query.per_page ?? 12;
      // cuking-be membatasi 100 baris per permintaan. Daftar admin yang meminta lebih
      // mengambil semua halaman lalu memotongnya sendiri.
      if (perPage > 100) {
        const items = (await listAll('/cats', filters)).map(catFromBe);
        const page = query.page ?? 1;
        return {
          items: items.slice((page - 1) * perPage, page * perPage),
          total: items.length,
          page,
          per_page: perPage,
        };
      }
      const payload = await request<Be[]>('/cats', {
        query: { ...filters, page: query.page, limit: perPage },
      });
      return paginated<Cat>(payload, catFromBe);
    },
    async get(id: string) {
      const payload = await request<Be>(`/cats/${id}`);
      return catFromBe(payload.data as Be);
    },
    async create(body: CatDraft) {
      const payload = await request<Be>('/cats', {
        method: 'POST',
        body: withFiles(catDraftToBe(body), 'photos', body.photo_files ?? []),
      });
      return catFromBe(payload.data as Be);
    },
    async update(id: string, body: Partial<Cat>) {
      const payload = await request<Be>(`/cats/${id}`, {
        method: 'PUT',
        body: withFiles(
          catDraftToBe(body as CatDraft, true),
          'photos',
          (body as CatDraft).photo_files ?? [],
        ),
      });
      return catFromBe(payload.data as Be);
    },
    async setStatus(id: string, status: Cat['status']) {
      const payload = await request<Be>(`/cats/${id}/status`, {
        method: 'PATCH',
        body: { status: catStatusToBe(status) },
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
      return (await listAll('/menus')).map(menuFromBe);
    },
    async create(body: MenuDraft, file?: File | null) {
      const payload = await request<Be>('/menus', {
        method: 'POST',
        body: withFiles(menuToBe(body, file), 'images', [file]),
      });
      return menuFromBe(payload.data as Be);
    },
    async update(id: string, body: Partial<MenuDraft>, file?: File | null) {
      const payload = await request<Be>(`/menus/${id}`, {
        method: 'PUT',
        body: withFiles(menuToBe(body, file), 'images', [file]),
      });
      return menuFromBe(payload.data as Be);
    },
    async remove(id: string) {
      await request<null>(`/menus/${id}`, { method: 'DELETE' });
      return { ok: true };
    },
    async toggleBestSeller(id: string, is_best_seller?: boolean) {
      const payload = await request<Be>(`/menus/${id}/best-seller`, {
        method: 'PATCH',
        body: is_best_seller === undefined ? {} : { is_best_seller },
      });
      return menuFromBe(payload.data as Be);
    },
    async template() {
      return { blob: await download('/menus/import/template'), name: 'template-menu.xlsx' };
    },
    async importFile(file: File) {
      return importSheet('/menus/import', file);
    },
  },

  promos: {
    /** Publik hanya melihat promo yang aktif dan sedang dalam rentang tanggal. */
    async list(onlyActive = true) {
      const rows = await listAll('/promos', { active_now: onlyActive ? 'true' : undefined });
      return rows.map(promoFromBe);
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
    async update(id: string, body: Partial<Promo>, file?: File | null) {
      const payload = await request<Be>(`/promos/${id}`, {
        method: 'PUT',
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
      // Token admin membuat /articles ikut mengirim draf; daftar publik hanya yang terbit.
      return (await listAll('/articles'))
        .map(articleFromBe)
        .filter((article) => article.status === 'Terbit');
    },
    async listAll() {
      return (await listAll('/articles')).map(articleFromBe);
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
            // Sampul yang dikosongkan dikirim sebagai larik kosong supaya cuking-be ikut menghapusnya.
            image_urls:
              file || !('cover_image_url' in body)
                ? undefined
                : body.cover_image_url
                  ? [absoluteUrl(body.cover_image_url)]
                  : [],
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
    /** Gambar di tengah isi artikel. Tidak mengubah image_urls (sampul). */
    async uploadContentImage(file: File) {
      const form = new FormData();
      form.append('image', file);
      const payload = await request<Be>('/articles/content-images', {
        method: 'POST',
        body: form,
      });
      const data = (payload.data ?? {}) as Be;
      const first = Array.isArray(data.images) ? (data.images[0] as Be | undefined) : undefined;
      const url = (typeof data.url === 'string' && data.url) || (first && String(first.url));
      if (!url) throw new Error('Alamat gambar tidak ada di balasan server.');
      return { url };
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
          preferences: preference
            ? ({
                ...preference,
                // cuking-be menyimpan area perawatan sebagai teks "Indoor; Semi-Outdoor".
                care_location: (Array.isArray(preference.care_location)
                  ? preference.care_location.map(String)
                  : String(preference.care_location ?? '').split(/[;,]/)
                )
                  .map((area) => area.trim())
                  .filter(Boolean),
              } as unknown as UserPreferencePayload)
            : null,
          result: { preference_id: String(preference?.id ?? ''), recommendations },
          screened_at: preference?.created_at ? String(preference.created_at) : null,
        };
      } catch (error) {
        if ((error as { status?: number }).status === 404) return null;
        throw error;
      }
    },
  },

  applications: {
    async formOptions(): Promise<AdoptionFormOptions> {
      const { data } = await request<{
        occupations: { safe: string[]; yellow: string[]; red: string };
        adoption_reasons: string[];
      }>('/adoptions/form-options');
      const { safe, yellow, red } = data.occupations;
      return { occupations: [...safe, ...yellow, red], adoption_reasons: data.adoption_reasons };
    },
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
        },
      });
      return ticketFromBe(payload.data as Be);
    },
    async list(status?: ApplicationStatus | 'semua'): Promise<AdoptionApplication[]> {
      const rows = await listAll('/adoptions/tickets', {
        status: status && status !== 'semua' ? status : undefined,
      });
      return rows.map(ticketFromBe);
    },
    async mine(): Promise<AdoptionApplication[]> {
      return (await listAll('/adoptions/tickets/me')).map(ticketFromBe);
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
      return (await listAll('/feedbacks')).map(feedbackFromBe);
    },
    async summary(): Promise<FeedbackSummary> {
      return (await request<FeedbackSummary>('/feedbacks/summary')).data;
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

  screeningReviews: {
    async create(body: { preference_id?: string; rating: number; comment: string }) {
      const payload = await request<Be>('/adoptions/reviews', { method: 'POST', body });
      return screeningReviewFromBe(payload.data as Be);
    },
    /** Penilaian akun ini untuk satu sesi screening. Null kalau belum menilai. */
    async mine(preferenceId: string): Promise<ScreeningReview | null> {
      const payload = await request<Be[]>('/adoptions/reviews/me', {
        query: { preference_id: preferenceId, limit: 1 },
      });
      const [row] = listOf(payload);
      return row ? screeningReviewFromBe(row) : null;
    },
    async list({ needs_review, ...query }: ScreeningReviewQuery = {}) {
      const payload = await request<Be[]>('/adoptions/reviews', {
        query: { ...query, needs_review: needs_review ? 'true' : undefined },
      });
      return paginated<ScreeningReview>(payload, screeningReviewFromBe);
    },
    async summary(): Promise<ScreeningReviewSummary> {
      return (await request<ScreeningReviewSummary>('/adoptions/reviews/summary')).data;
    },
    async analyze(id: string) {
      await request<Be>(`/adoptions/reviews/${id}/analyze`, { method: 'POST' });
    },
    async remove(id: string) {
      await request<null>(`/adoptions/reviews/${id}`, { method: 'DELETE' });
    },
  },

  chat: {
    async ask(message: string): Promise<ChatReply> {
      const payload = await postChat({ message });
      const reply = payload && typeof payload === 'object' ? chatReplyFromBe(payload as Be) : null;
      // Balasan 200 tanpa jawaban (proxy salah arah, halaman HTML) diperlakukan sebagai chatbot mati.
      if (!reply?.answer) {
        throw new ApiError('Balasan chat kosong.', 502, null, 'CHATBOT_UNAVAILABLE');
      }
      return reply;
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
      return (await listAll('/reservations/me')).map(reservationFromBe);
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
      return (await listAll('/shelters')).map(shelterFromBe);
    },
    async create(body: ShelterDraft, file?: File | null) {
      const payload = await request<Be>('/shelters', {
        method: 'POST',
        body: withFiles(
          {
            ...body,
            address: body.address ?? '',
            google_maps_url: body.google_maps_url ?? '',
            donation_accounts: body.donation_accounts ?? [],
            photo_url: file ? undefined : absoluteUrl(body.photo_url),
          },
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
          {
            ...body,
            address: body.address === undefined ? undefined : (body.address ?? ''),
            google_maps_url:
              body.google_maps_url === undefined ? undefined : (body.google_maps_url ?? ''),
            donation_accounts: body.donation_accounts,
            // String kosong menghapus foto di cuking-be. Tanpa kunci, foto lama tetap.
            photo_url:
              file || body.photo_url === undefined
                ? undefined
                : body.photo_url
                  ? absoluteUrl(body.photo_url)
                  : '',
          },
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
    /** cuking-be belum punya pencarian pengguna, jadi saringan dijalankan di browser. */
    async all() {
      return (await listAll('/users')).map(userFromBe);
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
      return (await listAll('/rag/knowledge')).map(knowledgeFromBe);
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

  faqs: {
    /** Tamu hanya menerima FAQ aktif. Admin menerima semuanya. */
    async list() {
      return (await listAll('/faqs')).map(faqFromBe);
    },
    async create(body: FaqDraft) {
      const payload = await request<Be>('/faqs', { method: 'POST', body });
      return faqFromBe(payload.data as Be);
    },
    async update(id: string, body: Partial<FaqDraft>) {
      const payload = await request<Be>(`/faqs/${id}`, { method: 'PUT', body });
      return faqFromBe(payload.data as Be);
    },
    async remove(id: string) {
      await request<null>(`/faqs/${id}`, { method: 'DELETE' });
    },
  },

  dashboard: {
    async summary(): Promise<DashboardSummary> {
      const payload = await request<DashboardSummary>('/dashboard/summary');
      return payload.data;
    },
  },

  security: {
    async health() {
      const payload = await request<Be>('/health');
      return healthFromBe(payload.data as Be);
    },
    async logs(query: { event?: string; ip?: string } = {}) {
      const payload = await request<Be[]>('/security/logs', {
        query: { ...query, limit: SECURITY_LOG_LIMIT },
      });
      return listOf(payload) as unknown as SecurityLog[];
    },
    async summary() {
      const payload = await request<SecuritySummary>('/security/summary');
      return payload.data;
    },
  },

  whatsapp: {
    async status(): Promise<WhatsAppStatus> {
      const payload = await request<Be>('/whatsapp/status');
      return waStatusFromBe(payload.data);
    },
    async reset(): Promise<WhatsAppStatus> {
      const payload = await request<Be>('/whatsapp/reset', { method: 'POST' });
      return waStatusFromBe(payload.data);
    },
    async sendTest(body?: { to?: string; message?: string }) {
      const to = body?.to?.trim() ?? '';
      const message = body?.message?.trim() ?? '';
      const payload = await request<Be>('/whatsapp/test', {
        method: 'POST',
        body: {
          ...(to ? { to } : {}),
          ...(message ? { message } : {}),
        },
      });
      return payload.data;
    },
  },
};

function waStatusFromBe(row: Be | null | undefined): WhatsAppStatus {
  const data = row ?? {};
  return {
    state: typeof data.state === 'string' && data.state ? data.state : 'unknown',
    ready: Boolean(data.ready),
    has_qr: Boolean(data.has_qr),
    qr_data_url: typeof data.qr_data_url === 'string' && data.qr_data_url ? data.qr_data_url : null,
    qr_generated_at:
      typeof data.qr_generated_at === 'string' && data.qr_generated_at
        ? data.qr_generated_at
        : null,
    connected_number:
      typeof data.connected_number === 'string' && data.connected_number
        ? data.connected_number
        : null,
    pending_queue_count:
      typeof data.pending_queue_count === 'number' && Number.isFinite(data.pending_queue_count)
        ? data.pending_queue_count
        : 0,
    last_error: typeof data.last_error === 'string' && data.last_error ? data.last_error : null,
  };
}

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

/** Tanpa tag (update sebagian) hasilnya undefined, jadi kolomnya tidak ikut terkirim. */
const tagged = (draft: CatDraft, tag: string) =>
  draft.personality_tags ? (draft.personality_tags.includes(tag) ? 'Ya' : 'Tidak') : undefined;

/** Form admin memakai umur bulan dan catatan kesehatan; BE memakai tahun lahir dan care_needs. */
function catDraftToBe(draft: CatDraft, partial = false): Be {
  const body: Be = {
    name: draft.name,
    shelter_id: partial && draft.shelter_id === undefined ? undefined : draft.shelter_id || null,
    gender: draft.gender,
    status: draft.status ? catStatusToBe(draft.status) : undefined,
    story: draft.story ?? undefined,
    care_needs: draft.health_notes ?? draft.care_needs ?? undefined,
    is_simulated: draft.is_simulated,
    energy_level:
      draft.energy_level ??
      (draft.energy_score != null
        ? draft.energy_score >= 4
          ? 'Tinggi'
          : 'Rendah'
        : partial
          ? undefined
          : 'Rendah'),
    friendliness_score:
      draft.friendliness_score ??
      (draft.sociability_score != null
        ? Math.round(draft.sociability_score)
        : partial
          ? undefined
          : 3),
    compatible_with_kids: draft.compatible_with_kids ?? tagged(draft, 'Ramah anak'),
    compatible_with_cats: draft.compatible_with_cats ?? tagged(draft, 'Bisa dengan kucing lain'),
    requires_cat_companion: draft.requires_cat_companion ?? tagged(draft, 'Butuh teman kucing'),
    needs_regular_play: draft.needs_regular_play ?? tagged(draft, 'Suka bermain'),
    req_experience:
      draft.req_experience ??
      (draft.personality_tags
        ? draft.personality_tags.includes('Cocok pemula')
          ? 'Pemula'
          : 'Berpengalaman'
        : undefined),
    is_in_cafe: draft.is_in_cafe ?? undefined,
    age_category: draft.age_category,
    weight_kg: draft.weight_kg ?? undefined,
    photo_urls:
      !draft.photo_files?.length && draft.photo_urls?.length
        ? draft.photo_urls.map(absoluteUrl)
        : undefined,
    req_housing: draft.req_housing?.length ? draft.req_housing : undefined,
    req_care_area: draft.req_care_area?.length ? draft.req_care_area : undefined,
    scratching_score: draft.scratching_score ?? undefined,
    biting_score: draft.biting_score ?? undefined,
    // String kosong dibaca backend sebagai null, jadi tanggal wafat bisa dihapus lagi.
    deceased_date: draft.deceased_date === undefined ? undefined : (draft.deceased_date ?? ''),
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
