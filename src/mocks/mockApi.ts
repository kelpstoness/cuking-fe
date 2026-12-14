import type {
  AdoptionApplication,
  ApplicationStatus,
  Article,
  DashboardSummary,
  Cat,
  CatQuery,
  CatDraft,
  ChatMessage,
  Feedback,
  Knowledge,
  KnowledgeDraft,
  LatestScreening,
  MenuDraft,
  PromoDraft,
  Menu,
  Paginated,
  PreferenceResult,
  Promo,
  Recommendation,
  Reservation,
  ReservationDraft,
  ReservationQuery,
  ReservationUpdate,
  SecurityLog,
  SecuritySummary,
  Shelter,
  ShelterDraft,
  SentimentLabel,
  TicketUpdate,
  SiteSettings,
  User,
  UserDraft,
} from '@/types/domain';
import type { AdoptionApplicationPayload, UserPreferencePayload } from '@/types/domain';
import { ApiError } from '@/types/api';
import {
  applicationSeed,
  articleSeed,
  catSeed,
  feedbackSeed,
  knowledgeSeed,
  menuSeed,
  promoSeed,
  reservationSeed,
  securityLogSeed,
  settingsSeed,
  sheltersSeed,
  userSeed,
} from '@/mocks/seed';
import { hariTanggal, jamSingkat, waLink } from '@/lib/format';

/* ------------------------------------------------------------------ */
/* Penyimpanan                                                         */
/* ------------------------------------------------------------------ */

interface MockState {
  cats: Cat[];
  menus: Menu[];
  promos: Promo[];
  articles: Article[];
  applications: AdoptionApplication[];
  feedback: Feedback[];
  settings: SiteSettings;
  shelters: Shelter[];
  reservations: Reservation[];
  knowledge: Knowledge[];
  users: (User & { password: string })[];
  session: string | null;
  /** Screening aktif per akun. Seperti cuking-be, hanya yang terakhir disimpan. */
  screenings: Record<string, LatestScreening>;
}

// Naik ke v2 karena peran 'adopter' berganti nama jadi 'user' seperti di cuking-be.
const STORAGE_KEY = 'cuking-mock-v2';

/** Mode contoh tidak mengirim email, jadi kodenya tetap dan ditampilkan di layar. */
export const MOCK_OTP = '481027';

const freshState = (): MockState => ({
  cats: structuredClone(catSeed),
  menus: structuredClone(menuSeed),
  promos: structuredClone(promoSeed),
  articles: structuredClone(articleSeed),
  applications: structuredClone(applicationSeed),
  feedback: structuredClone(feedbackSeed),
  settings: structuredClone(settingsSeed),
  shelters: structuredClone(sheltersSeed),
  reservations: reservationSeed(),
  knowledge: structuredClone(knowledgeSeed),
  users: [
    ...structuredClone(userSeed).map((u) => ({
      ...u,
      password: u.role === 'admin' ? 'admin123' : 'adopter123',
    })),
  ],
  session: null,
  screenings: {},
});

let state: MockState = load();

function load(): MockState {
  if (typeof localStorage === 'undefined') return freshState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    return { ...freshState(), ...(JSON.parse(raw) as MockState) };
  } catch {
    return freshState();
  }
}

function save() {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

export function resetMockData() {
  state = freshState();
  save();
}

/* ------------------------------------------------------------------ */
/* Utilitas                                                            */
/* ------------------------------------------------------------------ */

/** Mode contoh tidak mengunggah berkas. Gambar hanya tampil selama tab terbuka. */
const fileUrl = (file?: File | null) => (file ? URL.createObjectURL(file) : undefined);

const onlyLive = (): never => {
  throw new ApiError('Impor berkas hanya tersedia saat situs memakai data asli.', 400);
};

const wait = (ms = 320) => new Promise((resolve) => setTimeout(resolve, ms));

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

const nowIso = () => new Date().toISOString();

/** Dipakai untuk menguji state error tanpa mematikan jaringan. */
function shouldFail() {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('gagal') === '1';
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80);

const withShelter = (cat: Cat): Cat => ({
  ...cat,
  shelter: state.shelters.find((row) => row.id === cat.shelter_id) ?? null,
});

const currentUser = () => {
  if (!state.session) return null;
  return state.users.find((u) => u.id === state.session) ?? null;
};

const publicUser = (user: User & { password: string }): User => {
  const { password: _password, ...rest } = user;
  return rest;
};

/* ------------------------------------------------------------------ */
/* Kuis kecocokan (contoh aturan skor)                                 */
/* ------------------------------------------------------------------ */

function scoreCat(cat: Cat, prefs: UserPreferencePayload) {
  let score = 58;
  const reasons: string[] = [];

  const friendlyGap = Math.abs((cat.sociability_score ?? 3) - prefs.pref_friendly);
  score += friendlyGap <= 1 ? 8 : friendlyGap >= 3 ? -6 : 2;
  if (friendlyGap <= 1) {
    reasons.push(`keramahannya ${cat.sociability_score} dari 5 mendekati yang kamu cari`);
  }

  const targetEnergy = prefs.pref_energy === 2 ? 4 : 2;
  const energyGap = Math.abs((cat.energy_score ?? 3) - targetEnergy);
  score += energyGap === 0 ? 8 : energyGap === 1 ? 3 : -5;
  if (energyGap <= 1) {
    reasons.push(`energinya ${cat.energy_score} dari 5 pas dengan ritme rumahmu`);
  }

  if (prefs.pref_gender !== 'Tidak Ada') {
    score += cat.gender === prefs.pref_gender ? 6 : -8;
  }

  if (prefs.pref_age !== 'Tidak Ada') {
    score += cat.age_category === prefs.pref_age ? 6 : -4;
  }

  if (prefs.cat_experience === 1 || (cat.sociability_score ?? 3) <= 3) {
    score += 4;
  } else {
    score -= 3;
    reasons.push('sosialisasinya tinggi, perlu waktu adaptasi kalau baru pertama pelihara');
  }

  if (prefs.has_children === 1) {
    if (cat.personality_tags.includes('Pemalu')) score -= 8;
    if (cat.personality_tags.includes('Ramah')) {
      score += 4;
      reasons.push('sifatnya ramah untuk rumah dengan anak');
    }
  }

  if (
    (prefs.housing_type === 'Kost' || prefs.housing_type === 'Apartemen') &&
    (cat.energy_score ?? 3) >= 4
  ) {
    score -= 6;
  }

  if (cat.personality_tags.includes('Soliter') && prefs.existing_cat_count !== '0') {
    score -= 6;
  }

  if (prefs.daily_alone_hours === '>8' && (cat.sociability_score ?? 3) >= 4) {
    score -= 5;
    reasons.push('butuh teman main, sementara rumah cukup lama kosong');
  }

  const finalScore = Math.max(41, Math.min(97, Math.round(score * 10) / 10));
  const reason =
    reasons.length > 0
      ? `Cocok karena ${reasons.slice(0, 2).join(', ')}.`
      : 'Masih bisa dipertimbangkan, tapi perlu ngobrol dulu soal rutinitas di rumahmu.';

  return { score: finalScore, reason };
}

/* ------------------------------------------------------------------ */
/* Chatbot informasi                                                   */
/* ------------------------------------------------------------------ */

const chatKnowledge = () => {
  const hours = state.settings.opening_hours;
  const menuSample = state.menus
    .slice(0, 4)
    .map((m) => `${m.name} Rp${m.price.toLocaleString('id-ID')}`)
    .join(', ');
  return [
    {
      keys: ['jam', 'buka', 'tutup', 'operasional'],
      answer: `Bilik Kucing buka ${hours}. Kalau mau memastikan sebelum berangkat, chat WhatsApp ${state.settings.whatsapp_number} dulu.`,
    },
    {
      keys: ['alamat', 'lokasi', 'dimana', 'di mana', 'maps'],
      answer: `Alamatnya ${state.settings.address}. Patokannya dekat Kukusan, Beji.`,
    },
    {
      keys: ['menu', 'makan', 'minum', 'harga', 'kopi'],
      answer: `Contoh yang ada di papan menu: ${menuSample}. Daftar lengkap ada di halaman Menu & Promo.`,
    },
    {
      keys: ['adopsi', 'adopt', 'ambil kucing', 'syarat'],
      answer:
        'Alurnya: isi screening, lihat hasil saran, lalu ajukan adopsi di profil kucing. Pengajuan ditinjau pengelola lewat WhatsApp dan bisa diterima atau ditolak.',
    },
    {
      keys: ['reservasi', 'booking', 'meja', 'datang'],
      answer:
        'Pesan meja di halaman Reservasi: pilih tanggal, jam, dan jumlah tamu. Setelah terkirim kamu dapat kode, lalu konfirmasi ke admin lewat WhatsApp.',
    },
    {
      keys: ['bayar', 'pembayaran', 'cash', 'qris'],
      answer: 'Pembayaran di kafe langsung di kasir. Website ini tidak memproses pembayaran.',
    },
    {
      keys: ['kucing', 'profil', 'siapa saja'],
      answer: `Saat ini ada ${state.cats.length} kucing di data kami, ${state.cats.filter((c) => c.status === 'Tersedia').length} di antaranya sedang dibuka untuk adopsi. Cek halaman Kucing untuk profil lengkap.`,
    },
  ];
};

function answerChat(message: string) {
  const text = message.toLowerCase();
  const hit = chatKnowledge().find((entry) => entry.keys.some((key) => text.includes(key)));
  if (hit) return hit.answer;
  return `Aku belum punya jawaban untuk itu. Coba tanya soal menu, jam buka, alamat, reservasi, atau cara adopsi. Kalau tetap tidak ketemu, WhatsApp ${state.settings.whatsapp_number}.`;
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

export const mockApi = {
  auth: {
    async login(email: string, password: string) {
      await wait(360);
      const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user || user.password !== password) {
        throw new ApiError('Email atau kata sandi salah.', 401);
      }
      if (!user.is_email_verified) throw new ApiError('Email belum diverifikasi.', 403);
      state.session = user.id;
      save();
      return { user: publicUser(user), token: `mock.${user.id}` };
    },

    async register(payload: { full_name: string; email: string; password: string }) {
      await wait(420);
      if (state.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
        throw new ApiError('Email sudah terdaftar.', 409, { email: 'Email sudah terdaftar.' });
      }
      const user = {
        id: uid('usr'),
        full_name: payload.full_name,
        email: payload.email,
        whatsapp_number: null,
        city_or_address: null,
        avatar_url: null,
        role: 'user' as const,
        is_email_verified: false,
        is_simulated: false,
        created_at: nowIso(),
        password: payload.password,
      };
      state.users.push(user);
      save();
      return { user: publicUser(user), requires_verification: true };
    },

    async verifyEmail(email: string, otp: string) {
      await wait(360);
      const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user || otp !== MOCK_OTP) throw new ApiError('Kode salah atau kedaluwarsa.', 400);
      user.is_email_verified = true;
      save();
    },

    async resendVerification(_email: string) {
      await wait(300);
    },

    async forgotPassword(_email: string) {
      await wait(360);
    },

    async resetPassword(email: string, otp: string, newPassword: string) {
      await wait(360);
      const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user || otp !== MOCK_OTP) throw new ApiError('Kode salah atau kedaluwarsa.', 400);
      user.password = newPassword;
      save();
    },

    async googleLogin(idToken: string) {
      await wait(420);
      if (!idToken) throw new ApiError('Token Google kosong.', 400);
      const user = state.users.find((u) => u.email === 'adopter@bilikkucing.test');
      if (!user) throw new ApiError('Akun Google belum terhubung.', 401);
      state.session = user.id;
      save();
      return { user: publicUser(user), token: `mock.${user.id}` };
    },

    async me() {
      await wait(120);
      const user = currentUser();
      if (!user) throw new ApiError('Belum masuk.', 401);
      return publicUser(user);
    },

    async updateProfile(
      payload: Partial<Pick<User, 'full_name' | 'whatsapp_number' | 'city_or_address'>>,
    ) {
      await wait(300);
      const user = currentUser();
      if (!user) throw new ApiError('Belum masuk.', 401);
      Object.assign(user, payload);
      save();
      return publicUser(user);
    },

    async changePassword(oldPassword: string, newPassword: string) {
      await wait(300);
      const user = currentUser();
      if (!user) throw new ApiError('Belum masuk.', 401);
      if (user.password !== oldPassword) throw new ApiError('Kata sandi lama salah.', 400);
      user.password = newPassword;
      save();
    },

    async uploadAvatar(file: File) {
      await wait(300);
      const user = currentUser();
      if (!user) throw new ApiError('Belum masuk.', 401);
      user.avatar_url = fileUrl(file) ?? null;
      return publicUser(user);
    },

    async logout() {
      await wait(100);
      state.session = null;
      save();
      return { ok: true };
    },
  },

  site: {
    async get(): Promise<SiteSettings> {
      await wait(180);
      if (shouldFail()) throw new ApiError('Pengaturan situs gagal dimuat.', 500);
      return structuredClone(state.settings);
    },
    async update(payload: Partial<SiteSettings>) {
      await wait(300);
      state.settings = { ...state.settings, ...payload, updated_at: nowIso() };
      save();
      return structuredClone(state.settings);
    },
    async uploadHero(file: File) {
      await wait(300);
      state.settings = { ...state.settings, hero_image_url: fileUrl(file) ?? null };
      return structuredClone(state.settings);
    },
  },

  cats: {
    async list(query: CatQuery = {}): Promise<Paginated<Cat>> {
      await wait(340);
      if (shouldFail()) throw new ApiError('Data kucing gagal dimuat.', 500);
      const {
        q = '',
        status = 'semua',
        gender = 'semua',
        age_category = 'semua',
        personality = 'semua',
        sort = 'terbaru',
        page = 1,
        per_page = 6,
      } = query;

      let rows = state.cats.map(withShelter);
      if (q.trim()) {
        const needle = q.trim().toLowerCase();
        rows = rows.filter(
          (cat) =>
            cat.name.toLowerCase().includes(needle) ||
            cat.personality_tags.join(' ').toLowerCase().includes(needle),
        );
      }
      if (status !== 'semua') rows = rows.filter((cat) => cat.status === status);
      if (gender !== 'semua') rows = rows.filter((cat) => cat.gender === gender);
      if (age_category !== 'semua') rows = rows.filter((cat) => cat.age_category === age_category);
      if (personality !== 'semua')
        rows = rows.filter((cat) => cat.personality_tags.includes(personality));
      if (query.shelter_id) rows = rows.filter((cat) => cat.shelter_id === query.shelter_id);
      if (query.is_in_cafe)
        rows = rows.filter((cat) =>
          cat.is_in_cafe ? cat.is_in_cafe === query.is_in_cafe : cat.status === 'Hanya di Kafe',
        );

      if (sort === 'nama') rows = [...rows].sort((a, b) => a.name.localeCompare(b.name));
      else rows = [...rows].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

      const total = rows.length;
      const start = (page - 1) * per_page;
      return { items: rows.slice(start, start + per_page), total, page, per_page };
    },

    async get(id: string): Promise<Cat> {
      await wait(280);
      if (shouldFail()) throw new ApiError('Profil kucing gagal dimuat.', 500);
      const found = state.cats.find((cat) => cat.id === id);
      if (!found) throw new ApiError('Kucing tidak ditemukan.', 404);
      return withShelter(structuredClone(found));
    },

    async create(payload: CatDraft) {
      await wait(320);
      const { photo_url, photo_file, ...catFields } = payload;
      const cat: Cat = {
        ...catFields,
        id: uid('cat'),
        created_at: nowIso(),
        updated_at: nowIso(),
        photos: [
          {
            id: uid('ph'),
            cat_id: 'pending',
            photo_url: fileUrl(photo_file) ?? photo_url ?? '/media/cats/tuna.webp',
            is_primary: true,
            display_order: 1,
          },
        ],
      };
      state.cats.unshift(cat);
      save();
      return structuredClone(cat);
    },

    async update(id: string, payload: Partial<Cat>) {
      await wait(300);
      const index = state.cats.findIndex((cat) => cat.id === id);
      if (index < 0) throw new ApiError('Kucing tidak ditemukan.', 404);
      const { photo_url, photo_file, ...fields } = payload as Partial<CatDraft>;
      const photo = fileUrl(photo_file) ?? photo_url;
      state.cats[index] = {
        ...state.cats[index],
        ...fields,
        photos: photo
          ? [{ id: uid('ph'), cat_id: id, photo_url: photo, is_primary: true, display_order: 1 }]
          : state.cats[index].photos,
        updated_at: nowIso(),
      };
      save();
      return structuredClone(state.cats[index]);
    },

    async remove(id: string) {
      await wait(240);
      state.cats = state.cats.filter((cat) => cat.id !== id);
      save();
      return { ok: true };
    },
  },

  menus: {
    async list(): Promise<Menu[]> {
      await wait(260);
      if (shouldFail()) throw new ApiError('Menu gagal dimuat.', 500);
      return structuredClone(state.menus);
    },
    async create(payload: MenuDraft) {
      await wait(280);
      const row: Menu = {
        ...payload,
        id: uid('mn'),
        created_at: nowIso(),
        updated_at: nowIso(),
      };
      state.menus.push(row);
      save();
      return structuredClone(row);
    },
    async update(id: string, payload: Partial<Menu>) {
      await wait(260);
      const index = state.menus.findIndex((row) => row.id === id);
      if (index < 0) throw new ApiError('Menu tidak ditemukan.', 404);
      state.menus[index] = { ...state.menus[index], ...payload, updated_at: nowIso() };
      save();
      return structuredClone(state.menus[index]);
    },
    async remove(id: string) {
      await wait(220);
      state.menus = state.menus.filter((row) => row.id !== id);
      save();
      return { ok: true };
    },
    async template(): Promise<{ blob: Blob; name: string }> {
      return onlyLive();
    },
    async importFile(_file: File): Promise<{ imported_count: number }> {
      return onlyLive();
    },
  },

  promos: {
    async list(onlyActive = true): Promise<Promo[]> {
      await wait(240);
      if (shouldFail()) throw new ApiError('Promo gagal dimuat.', 500);
      const today = new Date().toISOString().slice(0, 10);
      return structuredClone(
        state.promos.filter((promo) => !onlyActive || (promo.is_active && promo.end_date >= today)),
      );
    },
    async create(payload: PromoDraft, file?: File | null) {
      await wait(260);
      const row: Promo = {
        ...payload,
        image_url: fileUrl(file) ?? payload.image_url,
        id: uid('pr'),
        created_at: nowIso(),
        updated_at: nowIso(),
      };
      state.promos.unshift(row);
      save();
      return structuredClone(row);
    },
    async update(id: string, payload: Partial<Promo>) {
      await wait(240);
      const index = state.promos.findIndex((row) => row.id === id);
      if (index < 0) throw new ApiError('Promo tidak ditemukan.', 404);
      state.promos[index] = { ...state.promos[index], ...payload, updated_at: nowIso() };
      save();
      return structuredClone(state.promos[index]);
    },
    async remove(id: string) {
      await wait(200);
      state.promos = state.promos.filter((row) => row.id !== id);
      save();
      return { ok: true };
    },
    async template(): Promise<{ blob: Blob; name: string }> {
      return onlyLive();
    },
    async importFile(_file: File): Promise<{ imported_count: number }> {
      return onlyLive();
    },
  },

  articles: {
    async list(): Promise<Article[]> {
      await wait(280);
      if (shouldFail()) throw new ApiError('Artikel gagal dimuat.', 500);
      return structuredClone(
        state.articles
          .filter((article) => article.status === 'Terbit')
          .sort((a, b) => ((a.published_at ?? '') < (b.published_at ?? '') ? 1 : -1)),
      );
    },
    async listAll(): Promise<Article[]> {
      await wait(240);
      return structuredClone(
        [...state.articles].sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1)),
      );
    },
    async get(slug: string): Promise<Article> {
      await wait(220);
      if (shouldFail()) throw new ApiError('Artikel gagal dimuat.', 500);
      const found = state.articles.find((article) => article.slug === slug);
      if (!found) throw new ApiError('Artikel tidak ditemukan.', 404);
      return structuredClone(found);
    },
    async create(input: Partial<Article> & Pick<Article, 'title' | 'content'>, file?: File | null) {
      await wait(300);
      const payload = file ? { ...input, cover_image_url: fileUrl(file) ?? null } : input;
      const row: Article = {
        id: uid('ar'),
        author_id: state.session,
        title: payload.title,
        slug: payload.slug?.trim() ? slugify(payload.slug) : slugify(payload.title),
        cover_image_url: payload.cover_image_url ?? null,
        excerpt: payload.excerpt ?? null,
        content: payload.content,
        status: payload.status ?? 'Draf',
        meta_title: payload.meta_title ?? null,
        meta_description: payload.meta_description ?? null,
        published_at: payload.status === 'Terbit' ? nowIso() : null,
        created_at: nowIso(),
        updated_at: nowIso(),
      };
      state.articles.unshift(row);
      save();
      return structuredClone(row);
    },
    async update(id: string, input: Partial<Article>, file?: File | null) {
      await wait(280);
      const payload = file ? { ...input, cover_image_url: fileUrl(file) ?? null } : input;
      const index = state.articles.findIndex((row) => row.id === id);
      if (index < 0) throw new ApiError('Artikel tidak ditemukan.', 404);
      const previous = state.articles[index];
      const next: Article = {
        ...previous,
        ...payload,
        updated_at: nowIso(),
        published_at:
          payload.status === 'Terbit' && !previous.published_at ? nowIso() : previous.published_at,
      };
      state.articles[index] = next;
      save();
      return structuredClone(next);
    },
    async remove(id: string) {
      await wait(220);
      state.articles = state.articles.filter((row) => row.id !== id);
      save();
      return { ok: true };
    },
  },

  quiz: {
    async submit(prefs: UserPreferencePayload): Promise<PreferenceResult> {
      await wait(760);
      if (shouldFail()) throw new ApiError('Perhitungan kecocokan gagal.', 500);
      const available = state.cats
        .filter((cat) => cat.status === 'Tersedia')
        .map((cat) => ({ cat: withShelter(cat), ...scoreCat(cat, prefs) }))
        .sort((a, b) => b.score - a.score)
        .map<Recommendation>((row, index) => ({
          id: uid('rec'),
          cat: {
            id: row.cat.id,
            name: row.cat.name,
            photo_url:
              row.cat.photos.find((photo) => photo.is_primary)?.photo_url ??
              row.cat.photos[0]?.photo_url ??
              null,
            age_category: row.cat.age_category,
            gender: row.cat.gender,
            status: row.cat.status,
            weight_kg: row.cat.weight_kg ?? null,
            friendliness_score: row.cat.sociability_score,
            energy_level: row.cat.energy_level ?? null,
            is_in_cafe: row.cat.is_in_cafe ?? null,
          },
          rank_order: index + 1,
          match_score: row.score,
          match_reason: row.reason,
        }));
      const result = { preference_id: uid('pref'), recommendations: available };
      if (state.session) {
        state.screenings[state.session] = {
          preferences: prefs,
          result,
          screened_at: new Date().toISOString(),
        };
        save();
      }
      return result;
    },
    async latest(): Promise<LatestScreening | null> {
      await wait(150);
      return state.session ? (state.screenings[state.session] ?? null) : null;
    },
  },

  applications: {
    async create(payload: AdoptionApplicationPayload): Promise<AdoptionApplication> {
      await wait(520);
      const user = currentUser();
      if (!user) throw new ApiError('Masuk dulu untuk mengajukan adopsi.', 401);
      const cat = state.cats.find((row) => row.id === payload.cat_id);
      if (!cat) throw new ApiError('Kucing tidak ditemukan.', 404);
      const row: AdoptionApplication = {
        id: uid('app'),
        user_id: user.id,
        cat_id: cat.id,
        cat_name: cat.name,
        preference_id: null,
        applicant_name: payload.applicant_name,
        whatsapp_number: payload.whatsapp_number,
        city_or_address: payload.city_or_address,
        question_3_answer: payload.occupation,
        question_4_answer: payload.adoption_reason,
        is_consent_agreed: payload.is_commitment_agreed,
        ai_match_score: null,
        status: 'Baru',
        return_reason: null,
        admin_notes: null,
        reviewed_at: null,
        is_simulated: false,
        created_at: nowIso(),
        updated_at: nowIso(),
        occupation: payload.occupation,
        adoption_reason: payload.adoption_reason,
        financial_readiness: payload.financial_readiness,
        existing_cats_sterilized: payload.existing_cats_sterilized,
        readiness_level: payload.readiness_level,
        proposed_interview_date: payload.proposed_interview_date,
        proposed_interview_time: payload.proposed_interview_time,
        source: 'mock',
      };
      state.applications.unshift(row);
      save();
      return structuredClone(row);
    },

    async list(status?: ApplicationStatus | 'semua'): Promise<AdoptionApplication[]> {
      await wait(300);
      if (shouldFail()) throw new ApiError('Pengajuan gagal dimuat.', 500);
      const rows = [...state.applications].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
      return structuredClone(
        !status || status === 'semua' ? rows : rows.filter((row) => row.status === status),
      );
    },

    async mine(): Promise<AdoptionApplication[]> {
      await wait(220);
      const user = currentUser();
      if (!user) return [];
      return structuredClone(state.applications.filter((row) => row.user_id === user.id));
    },

    async get(id: string): Promise<AdoptionApplication> {
      await wait(220);
      const found = state.applications.find((row) => row.id === id);
      if (!found) throw new ApiError('Pengajuan tidak ditemukan.', 404);
      return structuredClone(found);
    },

    async updateStatus(id: string, update: TicketUpdate) {
      await wait(300);
      const index = state.applications.findIndex((row) => row.id === id);
      if (index < 0) throw new ApiError('Pengajuan tidak ditemukan.', 404);
      state.applications[index] = {
        ...state.applications[index],
        status: update.status,
        admin_notes: update.admin_notes ?? state.applications[index].admin_notes,
        return_reason: update.return_reason ?? state.applications[index].return_reason,
        scheduled_interview_date: update.scheduled_interview_date ?? null,
        scheduled_interview_time: update.scheduled_interview_time ?? null,
        reviewed_at: nowIso(),
        updated_at: nowIso(),
      };
      save();
      return structuredClone(state.applications[index]);
    },
    async cancel(id: string) {
      await wait(260);
      const row = state.applications.find((item) => item.id === id);
      if (!row || row.user_id !== state.session) {
        throw new ApiError('Pengajuan tidak ditemukan.', 404);
      }
      row.status = 'Dibatalkan';
      save();
      return structuredClone(row);
    },
  },

  feedback: {
    async create(payload: { customer_name: string; rating: number; comment?: string }) {
      await wait(340);
      const row: Feedback = {
        id: uid('fb'),
        user_id: state.session,
        customer_name: payload.customer_name || 'Pelanggan',
        rating: payload.rating,
        comment: payload.comment ?? null,
        sentiment_label:
          payload.rating >= 4 ? 'Positif' : payload.rating === 3 ? 'Netral' : 'Negatif',
        is_simulated: false,
        created_at: nowIso(),
      };
      state.feedback.unshift(row);
      save();
      return structuredClone(row);
    },
    async setSentiment(id: string, label: SentimentLabel) {
      await wait(200);
      const row = state.feedback.find((item) => item.id === id);
      if (row) row.sentiment_label = label;
      save();
    },
    async analyze(id: string) {
      await wait(400);
      const row = state.feedback.find((item) => item.id === id);
      if (row) {
        row.sentiment_label = row.rating >= 4 ? 'Positif' : row.rating === 3 ? 'Netral' : 'Negatif';
      }
      save();
    },
    async remove(id: string) {
      await wait(200);
      state.feedback = state.feedback.filter((item) => item.id !== id);
      save();
    },
    async list(): Promise<Feedback[]> {
      await wait(240);
      if (shouldFail()) throw new ApiError('Ulasan gagal dimuat.', 500);
      return structuredClone(state.feedback);
    },
  },

  reservations: {
    async create(payload: ReservationDraft): Promise<Reservation> {
      await wait(420);
      const suffix = Math.floor(Math.random() * 0xffff)
        .toString(16)
        .toUpperCase()
        .padStart(4, '0');
      const row: Reservation = {
        id: uid('rsv'),
        reservation_code: `RSV-${new Date().getFullYear()}-${suffix}`,
        user_id: state.session,
        customer_name: payload.customer_name,
        whatsapp_number: payload.whatsapp_number,
        customer_email: payload.customer_email || null,
        reservation_date: payload.reservation_date,
        reservation_time: payload.reservation_time,
        guest_count: payload.guest_count,
        table_area: payload.table_area || null,
        special_requests: payload.special_requests || null,
        status: 'Menunggu Konfirmasi',
        table_number: null,
        admin_notes: null,
        created_at: nowIso(),
        updated_at: nowIso(),
      };
      state.reservations.unshift(row);
      save();
      return {
        ...row,
        whatsapp_confirmation_url: waLink(
          state.settings.whatsapp_number,
          [
            'Halo Admin Bilik Kucing! Saya ingin konfirmasi reservasi meja kafe:',
            `• Kode Booking: ${row.reservation_code}`,
            `• Nama: ${row.customer_name}`,
            `• Tanggal: ${hariTanggal(row.reservation_date)}`,
            `• Jam: ${jamSingkat(row.reservation_time)} WIB`,
            `• Jumlah Tamu: ${row.guest_count} orang`,
          ].join('\n'),
        ),
      };
    },
    async getByCode(code: string): Promise<Reservation> {
      await wait(300);
      const row = state.reservations.find(
        (item) => item.reservation_code.toLowerCase() === code.trim().toLowerCase(),
      );
      if (!row) throw new ApiError('Reservasi tidak ditemukan.', 404);
      return structuredClone(row);
    },
    async mine(): Promise<Reservation[]> {
      await wait(220);
      return structuredClone(
        state.reservations.filter((row) => state.session && row.user_id === state.session),
      );
    },
    async cancel(id: string): Promise<Reservation> {
      await wait(260);
      const row = state.reservations.find((item) => item.id === id);
      if (!row || row.user_id !== state.session) {
        throw new ApiError('Reservasi tidak ditemukan.', 404);
      }
      row.status = 'Dibatalkan';
      save();
      return structuredClone(row);
    },
    async list(query: ReservationQuery = {}): Promise<Paginated<Reservation>> {
      await wait(280);
      if (shouldFail()) throw new ApiError('Reservasi gagal dimuat.', 500);
      const { status = 'semua', reservation_date, search = '', page = 1, limit = 10 } = query;
      const needle = search.trim().toLowerCase();
      const rows = state.reservations.filter(
        (row) =>
          (status === 'semua' || row.status === status) &&
          (!reservation_date || row.reservation_date === reservation_date) &&
          (!needle ||
            [row.customer_name, row.reservation_code, row.whatsapp_number].some((value) =>
              value.toLowerCase().includes(needle),
            )),
      );
      const start = (page - 1) * limit;
      return {
        items: structuredClone(rows.slice(start, start + limit)),
        total: rows.length,
        page,
        per_page: limit,
      };
    },
    async update(id: string, payload: ReservationUpdate): Promise<Reservation> {
      await wait(280);
      const row = state.reservations.find((item) => item.id === id);
      if (!row) throw new ApiError('Reservasi tidak ditemukan.', 404);
      Object.assign(row, payload, { updated_at: nowIso() });
      save();
      return structuredClone(row);
    },
    async remove(id: string) {
      await wait(220);
      state.reservations = state.reservations.filter((row) => row.id !== id);
      save();
    },
  },

  shelters: {
    async list(): Promise<Shelter[]> {
      await wait(240);
      if (shouldFail()) throw new ApiError('Shelter gagal dimuat.', 500);
      return structuredClone(state.shelters);
    },
    async create(payload: ShelterDraft, file?: File | null): Promise<Shelter> {
      await wait(280);
      const row: Shelter = {
        ...payload,
        photo_url: fileUrl(file) ?? payload.photo_url ?? null,
        id: uid('shl'),
      };
      state.shelters.unshift(row);
      save();
      return structuredClone(row);
    },
    async update(id: string, payload: Partial<ShelterDraft>, file?: File | null): Promise<Shelter> {
      await wait(260);
      const row = state.shelters.find((item) => item.id === id);
      if (!row) throw new ApiError('Shelter tidak ditemukan.', 404);
      Object.assign(row, payload, file ? { photo_url: fileUrl(file) } : {});
      save();
      return structuredClone(row);
    },
    async remove(id: string) {
      await wait(220);
      state.shelters = state.shelters.filter((row) => row.id !== id);
      save();
    },
    async template() {
      return {
        blob: new Blob(['name,story,contact_info,is_active\n'], { type: 'text/csv' }),
        name: 'template-shelter.csv',
      };
    },
    /** Mode contoh hanya membaca CSV tanpa koma di dalam sel. BE menerima xlsx, xls, dan csv. */
    async importFile(file: File) {
      await wait(320);
      if (!file.name.toLowerCase().endsWith('.csv')) {
        throw new ApiError('Mode contoh hanya bisa membaca berkas CSV.', 400);
      }
      const rows = (await file.text())
        .split(/\r?\n/)
        .slice(1)
        .map((line) => line.split(',').map((cell) => cell.trim()))
        .filter(([name, story]) => name && story);
      rows.forEach(([name, story, contact, active]) =>
        state.shelters.unshift({
          id: uid('shl'),
          name,
          story,
          contact_info: contact || null,
          photo_url: null,
          is_active: active !== 'false',
        }),
      );
      save();
      return { imported_count: rows.length };
    },
  },

  users: {
    async list(page = 1, limit = 10): Promise<Paginated<User>> {
      await wait(240);
      if (shouldFail()) throw new ApiError('Pengguna gagal dimuat.', 500);
      const start = (page - 1) * limit;
      return {
        items: state.users.slice(start, start + limit).map(publicUser),
        total: state.users.length,
        page,
        per_page: limit,
      };
    },
    async create(payload: UserDraft): Promise<User> {
      await wait(280);
      if (state.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
        throw new ApiError('Email sudah terdaftar.', 409);
      }
      const row = {
        id: uid('usr'),
        full_name: payload.full_name,
        email: payload.email,
        role: payload.role,
        whatsapp_number: payload.whatsapp_number || null,
        city_or_address: payload.city_or_address || null,
        avatar_url: null,
        is_email_verified: true,
        is_simulated: false,
        created_at: nowIso(),
        password: payload.password ?? '',
      };
      state.users.push(row);
      save();
      return publicUser(row);
    },
    async update(id: string, payload: Partial<UserDraft>): Promise<User> {
      await wait(260);
      const row = state.users.find((item) => item.id === id);
      if (!row) throw new ApiError('Pengguna tidak ditemukan.', 404);
      Object.assign(row, payload);
      save();
      return publicUser(row);
    },
    async remove(id: string) {
      await wait(220);
      state.users = state.users.filter((row) => row.id !== id);
      save();
    },
  },

  knowledge: {
    async list(): Promise<Knowledge[]> {
      await wait(240);
      if (shouldFail()) throw new ApiError('Dokumen gagal dimuat.', 500);
      return structuredClone(state.knowledge);
    },
    async create(input: KnowledgeDraft, file?: File | null): Promise<Knowledge> {
      await wait(280);
      const payload = file ? { ...input, content: await file.text() } : input;
      const row = { ...payload, id: uid('kb'), created_at: nowIso(), updated_at: nowIso() };
      state.knowledge.unshift(row);
      save();
      return structuredClone(row);
    },
    async update(
      id: string,
      input: Partial<KnowledgeDraft>,
      file?: File | null,
    ): Promise<Knowledge> {
      await wait(260);
      const payload = file ? { ...input, content: await file.text() } : input;
      const row = state.knowledge.find((item) => item.id === id);
      if (!row) throw new ApiError('Dokumen tidak ditemukan.', 404);
      Object.assign(row, payload, { updated_at: nowIso() });
      save();
      return structuredClone(row);
    },
    async remove(id: string) {
      await wait(220);
      state.knowledge = state.knowledge.filter((row) => row.id !== id);
      save();
    },
  },

  dashboard: {
    async summary(): Promise<DashboardSummary> {
      await wait(200);
      const open = (status: string) => state.applications.filter((row) => row.status === status);
      const ratings = state.feedback.map((row) => row.rating);
      return {
        cats: {
          total: state.cats.length,
          available: state.cats.filter((cat) => cat.status === 'Tersedia').length,
          in_process: state.cats.filter((cat) => cat.status === 'Dalam proses').length,
          adopted: state.cats.filter((cat) => cat.status === 'Diadopsi').length,
        },
        adoptions: {
          pending_wa: open('Baru').length + open('Menunggu Konfirmasi WA').length,
          scheduled: open('Ditinjau').length + open('Jadwal Wawancara Disepakati').length,
          interview_done: open('Wawancara Selesai').length,
          red_flag_active: 0,
        },
        feedbacks: {
          total: ratings.length,
          average_rating: ratings.length
            ? ratings.reduce((sum, value) => sum + value, 0) / ratings.length
            : 0,
        },
      };
    },
  },

  security: {
    async logs(query: { event?: string; ip?: string } = {}): Promise<SecurityLog[]> {
      await wait(240);
      if (shouldFail()) throw new ApiError('Log gagal dimuat.', 500);
      return securityLogSeed().filter(
        (row) => (!query.event || row.event === query.event) && (!query.ip || row.ip === query.ip),
      );
    },
    async summary(): Promise<SecuritySummary> {
      await wait(200);
      const rows = securityLogSeed();
      const event_counts: Record<string, number> = {};
      const ips = new Map<string, SecuritySummary['top_ips'][number]>();
      rows.forEach((row) => {
        event_counts[row.event] = (event_counts[row.event] ?? 0) + 1;
        const seen = ips.get(row.ip);
        if (seen) seen.count += 1;
        else {
          ips.set(row.ip, {
            ip: row.ip,
            count: 1,
            last_seen: row.timestamp,
            last_event: row.event,
          });
        }
      });
      return {
        total_events: rows.length,
        alert_count: rows.filter((row) => row.level === 'error').length,
        event_counts,
        top_ips: [...ips.values()].sort((a, b) => b.count - a.count),
      };
    },
  },

  chat: {
    async ask(message: string, _history: ChatMessage[]): Promise<{ answer: string }> {
      await wait(620);
      if (shouldFail()) throw new ApiError('Asisten sedang tidak bisa dihubungi.', 503);
      return { answer: answerChat(message) };
    },
  },
};

export type MockApi = typeof mockApi;
