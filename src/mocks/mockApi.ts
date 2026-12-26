import type { CatPhoto } from '@/types/domain';
import type {
  AdoptionApplication,
  AdoptionFormOptions,
  ApplicationStatus,
  FeedbackSummary,
  ScreeningReview,
  ScreeningReviewQuery,
  ScreeningReviewSummary,
  SystemHealth,
  ScreeningSummary,
  RiskLevel,
  RiskReason,
  Article,
  DashboardSummary,
  Cat,
  CatAreaHtmPromo,
  CatQuery,
  CatDraft,
  ChatReply,
  Feedback,
  Knowledge,
  KnowledgeDraft,
  Faq,
  FaqDraft,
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
  WhatsAppStatus,
} from '@/types/domain';
import type { AdoptionApplicationPayload, UserPreferencePayload } from '@/types/domain';
import { ApiError } from '@/types/api';
import { ADOPTION_REASONS, OCCUPATIONS } from '@/features/adoption/options';
import { ACTIVE_TICKET, CANCELLABLE_TICKET, TICKET_TRANSITIONS } from '@/types/domain';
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
  faqSeed,
} from '@/mocks/seed';
import { hariTanggal, jamSingkat, waLink } from '@/lib/format';

interface MockState {
  cats: Cat[];
  menus: Menu[];
  promos: Promo[];
  articles: Article[];
  applications: AdoptionApplication[];
  feedback: Feedback[];
  screeningReviews: (ScreeningReview & { user_id: string })[];
  settings: SiteSettings;
  shelters: Shelter[];
  reservations: Reservation[];
  knowledge: Knowledge[];
  faqs: Faq[];
  /** password kosong berarti akun Google yang belum membuat kata sandi. */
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
  screeningReviews: [],
  settings: structuredClone(settingsSeed),
  shelters: structuredClone(sheltersSeed),
  reservations: reservationSeed(),
  knowledge: structuredClone(knowledgeSeed),
  faqs: structuredClone(faqSeed),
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
    const saved = { ...freshState(), ...(JSON.parse(raw) as MockState) };
    // Data contoh yang tersimpan sebelum kolom baru ditambahkan dilengkapi dari seed.
    const seedCode = new Map(freshState().cats.map((cat) => [cat.id, cat.cat_code]));
    saved.cats = saved.cats.map((cat) => ({
      ...cat,
      cat_code: cat.cat_code ?? seedCode.get(cat.id),
    }));
    saved.articles = saved.articles.map((article) => ({
      ...article,
      focus_keyword: article.focus_keyword ?? null,
      tags: article.tags ?? [],
      is_noindex: article.is_noindex ?? false,
    }));
    const seedShelter = new Map(sheltersSeed.map((row) => [row.id, row]));
    saved.shelters = saved.shelters.map((row) => {
      const seed = seedShelter.get(row.id);
      return {
        ...row,
        address: row.address ?? seed?.address ?? null,
        google_maps_url: row.google_maps_url ?? seed?.google_maps_url ?? null,
        donation_accounts: Array.isArray(row.donation_accounts)
          ? row.donation_accounts
          : structuredClone(seed?.donation_accounts ?? []),
      };
    });
    const seedMenu = new Map(menuSeed.map((row) => [row.id, row]));
    saved.menus = saved.menus.map((row) => ({
      ...row,
      variants: Array.isArray(row.variants)
        ? row.variants
        : structuredClone(seedMenu.get(row.id)?.variants ?? []),
    }));
    if (!Array.isArray(saved.settings.cat_area_rules)) {
      saved.settings.cat_area_rules = structuredClone(settingsSeed.cat_area_rules ?? []);
    }
    return saved;
  } catch {
    return freshState();
  }
}

function save() {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

const sentimentOf = (rating: number): SentimentLabel =>
  rating >= 4 ? 'Positif' : rating === 3 ? 'Netral' : 'Negatif';

function summarize(
  rows: { rating: number; sentiment_label: SentimentLabel | null }[],
): FeedbackSummary {
  const count = (label: SentimentLabel) =>
    rows.filter((row) => row.sentiment_label === label).length;
  return {
    total_reviews: rows.length,
    average_rating: rows.length ? rows.reduce((sum, row) => sum + row.rating, 0) / rows.length : 0,
    positive_count: count('Positif'),
    neutral_count: count('Netral'),
    negative_count: count('Negatif'),
  };
}

export function resetMockData() {
  state = freshState();
  save();
}

/** Mode contoh tidak mengunggah berkas. Gambar hanya tampil selama tab terbuka. */
const fileUrl = (file?: File | null) => (file ? URL.createObjectURL(file) : undefined);

const photoRows = (catId: string, files: File[] = [], urls: string[] = []): CatPhoto[] =>
  (files.length > 0 ? files.map((file) => URL.createObjectURL(file)) : urls).map((url, index) => ({
    id: uid('ph'),
    cat_id: catId,
    photo_url: url,
    is_primary: index === 0,
    display_order: index,
  }));

const onlyLive = (): never => {
  throw new ApiError('Impor berkas hanya tersedia saat situs memakai data asli.', 400);
};

const wait = (ms = 320) => new Promise((resolve) => setTimeout(resolve, ms));

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

const nowIso = () => new Date().toISOString();

/** Dipakai untuk menguji state error tanpa mematikan jaringan. */
/** Error 5xx tiruan membawa request_id, seperti yang akan dikirim backend, supaya kode laporan ikut teruji. */
function findMenuVariant(menu: Menu | undefined, variantLabel: string | null | undefined) {
  if (!variantLabel || !Array.isArray(menu?.variants)) return null;
  const target = variantLabel.trim().toLowerCase();
  return menu.variants.find((v) => v.label.trim().toLowerCase() === target) ?? null;
}

function enrichHtmPromos(
  promos: CatAreaHtmPromo[] | undefined,
  catAreaHtm: number | null,
  menus: Menu[],
): CatAreaHtmPromo[] {
  if (!Array.isArray(promos)) return [];
  const menuMap = new Map(menus.map((m) => [m.id, m]));
  const hasNormalHtm = catAreaHtm !== null && catAreaHtm !== undefined;

  const hydrateRef = (ref: { menu_id: string; variant_label?: string | null }) => {
    const menu = menuMap.get(ref.menu_id);
    const requestedVariant = ref.variant_label?.trim() || null;
    const matchedVariant = requestedVariant ? findMenuVariant(menu, requestedVariant) : null;
    const unit_price = !menu
      ? null
      : requestedVariant
        ? matchedVariant
          ? matchedVariant.price
          : null
        : menu.price;
    const is_available = menu
      ? Boolean(menu.is_available) && (!requestedVariant || Boolean(matchedVariant))
      : false;
    return {
      menu_id: ref.menu_id,
      variant_label: matchedVariant ? matchedVariant.label : requestedVariant,
      name: menu?.name ?? null,
      category: menu?.category ?? null,
      unit_price,
      is_available,
      image_url: menu?.image_url ?? null,
    };
  };

  return promos.map((p) => {
    const htm_quantity =
      Number.isInteger(p.htm_quantity) && p.htm_quantity >= 1 ? p.htm_quantity : 1;
    const items = (p.items ?? []).map((entry) => {
      const hydrated = hydrateRef(entry);
      return {
        ...hydrated,
        quantity: entry.quantity,
        subtotal: hydrated.unit_price !== null ? hydrated.unit_price * entry.quantity : null,
      };
    });
    const choice_groups = (p.choice_groups ?? []).map((group) => {
      const pick_count =
        Number.isInteger(group.pick_count) && group.pick_count >= 1 ? group.pick_count : 1;
      const options = (group.options ?? []).map((opt) => hydrateRef(opt));
      const priced = options
        .map((opt) => opt.unit_price)
        .filter((val): val is number => val !== null && val !== undefined);
      const min_subtotal = priced.length > 0 ? Math.min(...priced) * pick_count : 0;
      const max_subtotal = priced.length > 0 ? Math.max(...priced) * pick_count : 0;
      return {
        label: group.label,
        pick_count,
        min_subtotal,
        max_subtotal,
        options,
      };
    });
    const items_total = items.reduce((sum, item) => sum + (item.subtotal ?? 0), 0);
    const choices_min_total = choice_groups.reduce((sum, g) => sum + g.min_subtotal, 0);
    const choices_max_total = choice_groups.reduce((sum, g) => sum + g.max_subtotal, 0);
    const htm_total = hasNormalHtm ? catAreaHtm * htm_quantity : null;
    const normal_price_min = hasNormalHtm ? (htm_total ?? 0) + items_total + choices_min_total : null;
    const normal_price_max = hasNormalHtm ? (htm_total ?? 0) + items_total + choices_max_total : null;
    const normal_price = normal_price_min;
    const explicit = p.price !== null && p.price !== undefined ? p.price : null;
    const price = explicit !== null ? explicit : normal_price;
    const savings_min =
      normal_price_min !== null && price !== null && normal_price_min > price
        ? normal_price_min - price
        : 0;
    const savings_max =
      normal_price_max !== null && price !== null && normal_price_max > price
        ? normal_price_max - price
        : 0;

    return {
      title: p.title,
      htm_quantity,
      price,
      htm_total,
      items_total,
      normal_price,
      normal_price_min,
      normal_price_max,
      savings: savings_min,
      savings_min,
      savings_max,
      note: p.note ?? null,
      items,
      choice_groups,
    };
  });
}

function serverError(message: string) {
  return new ApiError(message, 500, null, null, crypto.randomUUID());
}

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

/** Versi ringkas evaluateAdoptionRisk di cuking-be (utils/adoptionMatcher.js). */
function evaluateRisk(
  prefs: UserPreferencePayload | null | undefined,
  ticket: AdoptionApplicationPayload,
): { risk_level: RiskLevel; red_flag_reasons: RiskReason[] } {
  const reasons: RiskReason[] = [];
  const flag = (level: RiskReason['level'], field: string, message: string) =>
    reasons.push({ level, field, message });
  if (prefs?.housing_type === 'Kost')
    flag('red', 'housing_type', 'Tipe hunian Kost memicu Flag Merah.');
  else if (prefs?.housing_type === 'Kontrakan') {
    flag('yellow', 'housing_type', 'Tipe hunian Kontrakan memicu Flag Kuning.');
  }
  if (prefs?.existing_cat_count === '>5') {
    flag('red', 'existing_cat_count', 'Jumlah kucing eksisting >5 ekor memicu Flag Merah.');
  }
  if (prefs && prefs.cat_experience === 0) {
    flag('yellow', 'cat_experience', 'Pengalaman Pemula memicu Flag Kuning.');
  }
  if (ticket.financial_readiness === 'Tidak') {
    flag('red', 'financial_readiness', 'Kesiapan biaya medis bernilai Tidak (Flag Merah).');
  }
  if (ticket.existing_cats_sterilized === 'Belum') {
    flag('red', 'existing_cats_sterilized', 'Kucing eksisting belum disteril (Flag Merah).');
  }
  const occupation = ticket.occupation.trim();
  if (occupation === 'Belum / Tidak Bekerja') {
    flag('red', 'occupation', `Status pekerjaan "${occupation}" memicu Flag Merah.`);
  } else if (
    ['Pelajar / Mahasiswa', 'Pekerja Lepas (Freelancer)', 'Ibu Rumah Tangga (IRT)'].includes(
      occupation,
    )
  ) {
    flag('yellow', 'occupation', `Pekerjaan "${occupation}" memicu Flag Kuning.`);
  } else if (!(OCCUPATIONS as readonly string[]).includes(occupation)) {
    flag('yellow', 'occupation', `Pekerjaan Lainnya ("${occupation}") memicu Flag Kuning.`);
  }
  const reason = ticket.adoption_reason.trim();
  if (reason === 'Menambah koleksi') {
    flag('red', 'adoption_reason', 'Alasan adopsi "Menambah koleksi" memicu Flag Merah.');
  } else if (!ADOPTION_REASONS.some((item) => item.value === reason)) {
    flag('yellow', 'adoption_reason', `Alasan adopsi Free Text ("${reason}") memicu Flag Kuning.`);
  }
  if (ticket.readiness_level === 'Tidak Siap') {
    flag('red', 'readiness_level', 'Tingkat kesiapan "Tidak Siap" memicu Flag Merah.');
  } else if (ticket.readiness_level === 'Masih jauh') {
    flag('yellow', 'readiness_level', 'Tingkat kesiapan "Masih jauh" memicu Flag Kuning.');
  }
  const risk_level: RiskLevel = reasons.some((r) => r.level === 'red')
    ? 'Red Flag'
    : reasons.length
      ? 'Perlu Konfirmasi'
      : 'Aman';
  return { risk_level, red_flag_reasons: reasons };
}

/** Ringkasan jawaban screening yang ikut di tiket, seperti preference_summary di cuking-be. */
function screeningSummary(
  prefs: UserPreferencePayload | null | undefined,
): ScreeningSummary | null {
  if (!prefs) return null;
  return {
    housing_type: prefs.housing_type,
    care_location: prefs.care_location,
    existing_cat_count: prefs.existing_cat_count,
    has_children: prefs.has_children === 1,
    cat_experience: prefs.cat_experience === 1,
    daily_alone_hours: prefs.daily_alone_hours,
  };
}

/** Status kucing ikut tiket, mengikuti adoption.service.js di cuking-be. */
function syncCatStatus(catId: string, next: ApplicationStatus, ticketId: string) {
  const cat = state.cats.find((row) => row.id === catId);
  if (!cat) return;
  if (next === 'Jadwal Wawancara Disepakati') cat.status = 'Dalam proses';
  else if (next === 'Disetujui (Diadopsi)') {
    cat.status = 'Diadopsi';
    cat.is_in_cafe = 'Tidak';
  } else if (next === 'Dikembalikan') {
    cat.status = 'Tersedia';
    cat.is_in_cafe = 'Ya';
  } else if ((next === 'Ditolak' || next === 'Dibatalkan') && cat.status === 'Dalam proses') {
    const otherInterview = state.applications.some(
      (row) =>
        row.id !== ticketId && row.cat_id === catId && row.status === 'Jadwal Wawancara Disepakati',
    );
    if (!otherInterview) cat.status = 'Tersedia';
  }
}

const publicUser = (user: User & { password: string }): User => {
  const { password, ...rest } = user;
  return {
    ...rest,
    has_password: Boolean(password),
    is_google_linked: Boolean(user.google_email),
    google_email: user.google_email ?? null,
  };
};

/** Akun Google tiruan. Mode contoh tidak memanggil Google, jadi semua token mewakili akun ini. */
export const MOCK_GOOGLE_EMAIL = 'google.contoh@gmail.test';

function scoreCat(cat: Cat, prefs: UserPreferencePayload) {
  let score = 58;
  const reasons: string[] = [];

  const friendlyGap = Math.abs((cat.sociability_score ?? 3) - prefs.pref_friendly);
  score += friendlyGap <= 1 ? 8 : friendlyGap >= 3 ? -6 : 2;
  if (friendlyGap <= 1) {
    reasons.push(`Keramahannya ${cat.sociability_score} dari 5, mendekati yang kamu cari.`);
  }

  const targetEnergy = prefs.pref_energy === 2 ? 4 : 2;
  const energyGap = Math.abs((cat.energy_score ?? 3) - targetEnergy);
  score += energyGap === 0 ? 8 : energyGap === 1 ? 3 : -5;
  if (energyGap <= 1) {
    reasons.push(`Energinya ${cat.energy_score} dari 5, pas dengan ritme rumahmu.`);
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
    reasons.push(
      'Suka ditemani, jadi perlu waktu adaptasi kalau kamu baru pertama pelihara kucing.',
    );
  }

  if (prefs.has_children === 1) {
    if (cat.personality_tags.includes('Pemalu')) score -= 8;
    if (cat.personality_tags.includes('Ramah')) {
      score += 4;
      reasons.push('Sifatnya ramah untuk rumah dengan anak.');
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
    reasons.push('Butuh teman main, sementara rumahmu kosong lebih dari 8 jam.');
  }

  const finalScore = Math.max(41, Math.min(97, Math.round(score * 10) / 10));
  if (reasons.length === 0) {
    reasons.push('Masih bisa dipertimbangkan, tapi perlu ngobrol dulu soal rutinitas di rumahmu.');
  }

  return { score: finalScore, reasons };
}

const chatKnowledge = () => {
  const hours = state.settings.opening_hours;
  const menuSample = state.menus
    .slice(0, 4)
    .map((m) => `${m.name} Rp${m.price.toLocaleString('id-ID')}`)
    .join(', ');
  const about = (id: string, title: string) => ({ id, title, url: '/tentang' });
  return [
    {
      keys: ['jam', 'buka', 'tutup', 'operasional'],
      answer: `Bilik Kucing buka ${hours}.`,
      source: about('site-hours', 'Jam buka Bilik Kucing'),
    },
    {
      keys: ['alamat', 'lokasi', 'dimana', 'di mana', 'maps'],
      answer: `Alamatnya ${state.settings.address}.`,
      source: about('site-address', 'Alamat Bilik Kucing'),
    },
    {
      keys: ['menu', 'makan', 'minum', 'harga', 'kopi', 'latte', 'waffle'],
      answer: `Beberapa yang ada di menu: ${menuSample}. Daftar lengkapnya ada di halaman Menu.`,
      source: { id: 'menus', title: 'Menu Bilik Kucing', url: '/menu' },
    },
    {
      keys: ['adopsi', 'adopt', 'ambil kucing', 'syarat'],
      answer:
        'Alurnya: isi screening, lihat kucing yang cocok, lalu ajukan adopsi di profil kucingnya. Pengelola membaca pengajuanmu dan mengajak ngobrol lewat WhatsApp sebelum ada keputusan.',
      source: { id: 'kb-02', title: 'Alur dan syarat adopsi', url: '/adopsi#alur' },
    },
    {
      keys: ['reservasi', 'booking', 'meja', 'pesan tempat'],
      answer:
        'Pesan meja di halaman Reservasi: pilih tanggal, jam, dan jumlah tamu. Setelah terkirim kamu dapat kode, lalu konfirmasi ke admin lewat WhatsApp.',
      source: { id: 'reservasi', title: 'Reservasi meja', url: '/reservasi' },
    },
    {
      keys: ['catroom', 'aturan', 'peraturan', 'boleh'],
      answer:
        'Sebelum masuk catroom, lepas alas kaki dan cuci tangan dulu. Jangan pakai flash, jangan menggendong kucing secara paksa, dan jangan memberi makanan manusia.',
      source: { id: 'kb-01', title: 'Peraturan masuk catroom', url: null },
    },
    {
      keys: ['kucing', 'profil', 'siapa saja'],
      answer: `Saat ini ada ${state.cats.length} kucing di data kami, ${state.cats.filter((c) => c.status === 'Tersedia').length} di antaranya sedang dibuka untuk adopsi.`,
      source: { id: 'cats', title: 'Adopsi', url: '/adopsi' },
    },
  ];
};

/** Meniru jawaban cuking-ai: answered, no_context (topik kafe tapi belum ada datanya), atau out_of_scope. */
function answerChat(message: string): ChatReply {
  const text = message.toLowerCase();
  const hit = chatKnowledge().find((entry) => entry.keys.some((key) => text.includes(key)));
  if (hit) return { status: 'answered', answer: hit.answer, sources: [hit.source] };
  if (/kafe|cafe|bilik|kucing|kunjung|parkir|wifi|promo|harga/.test(text)) {
    return {
      status: 'no_context',
      answer: `Informasinya belum tersedia. Kamu bisa menghubungi pengelola Bilik Kucing lewat WhatsApp di ${state.settings.whatsapp_number}.`,
      sources: [],
    };
  }
  return {
    status: 'out_of_scope',
    answer:
      'Aku bisa bantu soal Bilik Kucing, seperti adopsi atau reservasi kunjungan. Ada yang ingin kamu tanyakan tentang itu?',
    sources: [],
  };
}

/** Batas 10 pesan per menit, sama dengan usulan untuk backend. */
const chatSentAt: number[] = [];

export const mockApi = {
  auth: {
    async login(email: string, password: string) {
      await wait(360);
      const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user || !user.password || user.password !== password) {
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
        throw new ApiError(
          'Email sudah terdaftar.',
          409,
          { email: 'Email sudah terdaftar.' },
          'EMAIL_TAKEN',
        );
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

    async forgotPassword(email: string) {
      await wait(360);
      const user = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      // Seperti cuking-be: akun Google tanpa kata sandi tidak bisa reset.
      if (user && !user.password)
        throw new ApiError('Akun Google tidak punya kata sandi.', 400, null, 'GOOGLE_ONLY_ACCOUNT');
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
      // Aturan sama dengan cuking-be: cari lewat akun Google yang terhubung dulu, lalu lewat email.
      let user = state.users.find((u) => u.google_email === MOCK_GOOGLE_EMAIL);
      if (!user) {
        const sameEmail = state.users.find((u) => u.email === MOCK_GOOGLE_EMAIL);
        if (sameEmail?.password) {
          throw new ApiError(
            'An account with this email already exists. Please log in with your email and password, then link your Google account manually.',
            409,
            null,
            'EMAIL_HAS_PASSWORD',
          );
        }
        user = sameEmail ?? {
          id: uid('usr'),
          full_name: 'Pengguna Google Contoh',
          email: MOCK_GOOGLE_EMAIL,
          whatsapp_number: null,
          city_or_address: null,
          avatar_url: null,
          role: 'user' as const,
          is_email_verified: true,
          is_simulated: false,
          created_at: nowIso(),
          password: '',
        };
        user.google_email = MOCK_GOOGLE_EMAIL;
        if (!sameEmail) state.users.push(user);
      }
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
      if (user.password !== oldPassword)
        throw new ApiError('Kata sandi lama salah.', 400, null, 'WRONG_CURRENT_PASSWORD');
      user.password = newPassword;
      save();
    },

    async setPassword(newPassword: string) {
      await wait(300);
      const user = currentUser();
      if (!user) throw new ApiError('Belum masuk.', 401);
      if (user.password) {
        throw new ApiError(
          'This account already has a password. Please use change password instead.',
          400,
        );
      }
      user.password = newPassword;
      save();
    },

    async linkGoogle(idToken: string) {
      await wait(420);
      const user = currentUser();
      if (!user) throw new ApiError('Belum masuk.', 401);
      if (!idToken) throw new ApiError('Token Google kosong.', 400);
      if (user.google_email) {
        throw new ApiError(
          'Your account is already linked to a Google account.',
          409,
          null,
          'GOOGLE_ALREADY_LINKED',
        );
      }
      if (state.users.some((u) => u.id !== user.id && u.google_email === MOCK_GOOGLE_EMAIL)) {
        throw new ApiError(
          'This Google account is already linked to another user.',
          409,
          null,
          'GOOGLE_LINKED_ELSEWHERE',
        );
      }
      if (state.users.some((u) => u.id !== user.id && u.email === MOCK_GOOGLE_EMAIL)) {
        throw new ApiError(
          'This Google email is already associated with another user account.',
          409,
          null,
          'GOOGLE_LINKED_ELSEWHERE',
        );
      }
      user.google_email = MOCK_GOOGLE_EMAIL;
      save();
      return publicUser(user);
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
      if (shouldFail()) throw serverError('Pengaturan situs gagal dimuat.');
      return {
        ...structuredClone(state.settings),
        cat_area_htm_promos: enrichHtmPromos(
          state.settings.cat_area_htm_promos,
          state.settings.cat_area_htm ?? null,
          state.menus,
        ),
      };
    },
    async update(payload: Partial<SiteSettings>) {
      await wait(300);
      const next: Partial<SiteSettings> = { ...payload };
      if (next.cat_area_htm_note === '') next.cat_area_htm_note = null;
      if (next.cat_area_max_guests !== undefined && next.cat_area_max_guests !== null) {
        if (
          !Number.isInteger(next.cat_area_max_guests) ||
          next.cat_area_max_guests < 1 ||
          next.cat_area_max_guests > 30
        ) {
          throw new ApiError('Maksimal tamu Catroom Area harus antara 1 sampai 30 orang.', 422);
        }
      }
      const effectiveHtm =
        next.cat_area_htm !== undefined ? next.cat_area_htm : (state.settings.cat_area_htm ?? null);
      if (next.cat_area_htm_promos !== undefined) {
        if (!Array.isArray(next.cat_area_htm_promos) || next.cat_area_htm_promos.length > 20) {
          throw new ApiError('Maksimal 20 paket promo HTM.', 422);
        }
        const menuMap = new Map(state.menus.map((m) => [m.id, m]));
        next.cat_area_htm_promos = next.cat_area_htm_promos.map((item) => {
          const title = item.title.trim();
          if (title.length < 2 || title.length > 100) {
            throw new ApiError('Nama paket promo HTM harus 2 sampai 100 karakter.', 422);
          }
          const htm_quantity = Number.isInteger(item.htm_quantity) ? item.htm_quantity : 1;
          if (htm_quantity < 1 || htm_quantity > 30) {
            throw new ApiError('Jumlah HTM dalam paket harus 1 sampai 30.', 422);
          }
          const price = item.price === undefined ? null : item.price;
          if (price === null && effectiveHtm === null) {
            throw new ApiError('Harga paket wajib diisi jika HTM normal belum diset.', 422);
          }
          if (price !== null && (!Number.isInteger(price) || price < 0 || price > 10_000_000)) {
            throw new ApiError('Harga paket promo HTM harus 0 sampai Rp10.000.000.', 422);
          }
          const note = item.note?.trim() || null;
          if (note && note.length > 300) {
            throw new ApiError('Catatan paket promo HTM maksimal 300 karakter.', 422);
          }
          const rawItems = Array.isArray(item.items) ? item.items : [];
          if (rawItems.length > 20) {
            throw new ApiError('Maksimal 20 menu per paket promo HTM.', 422);
          }
          const seen = new Set<string>();
          const items = rawItems.map((entry) => {
            const menu = menuMap.get(entry.menu_id);
            if (!menu) {
              throw new ApiError('Menu di dalam paket tidak ditemukan.', 422);
            }
            const rawVariant = entry.variant_label?.trim() || null;
            let matchedLabel: string | null = null;
            if (rawVariant) {
              const matched = findMenuVariant(menu, rawVariant);
              if (!matched) {
                throw new ApiError(
                  `Varian "${rawVariant}" tidak ditemukan pada menu "${menu.name}".`,
                  422,
                );
              }
              matchedLabel = matched.label;
            }
            const compositeKey = `${entry.menu_id}:${(matchedLabel ?? '').toLowerCase()}`;
            if (seen.has(compositeKey)) {
              throw new ApiError(
                'Menu dan varian yang sama tidak boleh dipilih dua kali dalam satu paket.',
                422,
              );
            }
            seen.add(compositeKey);
            if (!Number.isInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 50) {
              throw new ApiError('Jumlah menu dalam paket harus 1 sampai 50.', 422);
            }
            return {
              menu_id: entry.menu_id,
              variant_label: matchedLabel,
              quantity: entry.quantity,
            };
          });
          const rawChoiceGroups = Array.isArray(item.choice_groups) ? item.choice_groups : [];
          if (rawChoiceGroups.length > 10) {
            throw new ApiError('Maksimal 10 grup pilihan per paket promo HTM.', 422);
          }
          const choice_groups = rawChoiceGroups.map((group) => {
            const label = group.label.trim();
            if (label.length < 2 || label.length > 80) {
              throw new ApiError('Nama grup pilihan harus 2 sampai 80 karakter.', 422);
            }
            const pick_count = Number.isInteger(group.pick_count) ? group.pick_count : 1;
            if (pick_count < 1 || pick_count > 20) {
              throw new ApiError('Jumlah pilih harus 1 sampai 20.', 422);
            }
            const rawOpts = Array.isArray(group.options) ? group.options : [];
            if (rawOpts.length < 1 || rawOpts.length > 30) {
              throw new ApiError('Setiap grup pilihan harus punya 1 sampai 30 opsi menu.', 422);
            }
            const seenOpts = new Set<string>();
            const options = rawOpts.map((opt) => {
              const menu = menuMap.get(opt.menu_id);
              if (!menu) {
                throw new ApiError('Menu pada opsi pilihan tidak ditemukan.', 422);
              }
              const rawVariant = opt.variant_label?.trim() || null;
              let matchedLabel: string | null = null;
              if (rawVariant) {
                const matched = findMenuVariant(menu, rawVariant);
                if (!matched) {
                  throw new ApiError(
                    `Varian "${rawVariant}" tidak ditemukan pada menu "${menu.name}".`,
                    422,
                  );
                }
                matchedLabel = matched.label;
              }
              const compositeKey = `${opt.menu_id}:${(matchedLabel ?? '').toLowerCase()}`;
              if (seenOpts.has(compositeKey)) {
                throw new ApiError(
                  'Menu dan varian yang sama tidak boleh duplikat dalam satu grup pilihan.',
                  422,
                );
              }
              seenOpts.add(compositeKey);
              return { menu_id: opt.menu_id, variant_label: matchedLabel };
            });
            return { label, pick_count, options };
          });
          return { title, htm_quantity, price, note, items, choice_groups };
        });
      }
      if (next.cat_area_rules !== undefined) {
        if (!Array.isArray(next.cat_area_rules) || next.cat_area_rules.length > 30) {
          throw new ApiError('Maksimal 30 aturan Catroom Area.', 422);
        }
        next.cat_area_rules = next.cat_area_rules.map((rule) => {
          const title = rule.title.trim();
          if (title.length < 2 || title.length > 120) {
            throw new ApiError('Judul aturan Catroom Area harus 2 sampai 120 karakter.', 422);
          }
          const description = rule.description?.trim() || null;
          if (description && description.length > 500) {
            throw new ApiError('Penjelasan aturan Catroom Area maksimal 500 karakter.', 422);
          }
          return { title, description };
        });
      }
      state.settings = { ...state.settings, ...next, updated_at: nowIso() };
      save();
      return {
        ...structuredClone(state.settings),
        cat_area_htm_promos: enrichHtmPromos(
          state.settings.cat_area_htm_promos,
          state.settings.cat_area_htm ?? null,
          state.menus,
        ),
      };
    },
    async uploadHero(file: File) {
      await wait(300);
      state.settings = { ...state.settings, hero_image_url: fileUrl(file) ?? null };
      return structuredClone(state.settings);
    },
    async uploadLogo(file: File) {
      await wait(300);
      state.settings = { ...state.settings, logo_url: fileUrl(file) ?? null };
      save();
      return structuredClone(state.settings);
    },
  },

  cats: {
    async list(query: CatQuery = {}): Promise<Paginated<Cat>> {
      await wait(340);
      if (shouldFail()) throw serverError('Data kucing gagal dimuat.');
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
      if (shouldFail()) throw serverError('Profil kucing gagal dimuat.');
      // cuking-be menerima UUID atau cat_code (BK001) di alamat yang sama.
      const found = state.cats.find(
        (cat) => cat.id === id || cat.cat_code?.toUpperCase() === id.toUpperCase(),
      );
      if (!found) throw new ApiError('Kucing tidak ditemukan.', 404);
      return withShelter(structuredClone(found));
    },

    async create(payload: CatDraft) {
      await wait(320);
      const { photo_urls, photo_files, ...catFields } = payload;
      const id = uid('cat');
      const cat: Cat = {
        ...catFields,
        id,
        created_at: nowIso(),
        updated_at: nowIso(),
        photos: photoRows(id, photo_files, photo_urls),
      };
      state.cats.unshift(cat);
      save();
      return structuredClone(cat);
    },

    async update(id: string, payload: Partial<Cat>) {
      await wait(300);
      const index = state.cats.findIndex((cat) => cat.id === id);
      if (index < 0) throw new ApiError('Kucing tidak ditemukan.', 404);
      const { photo_urls, photo_files, ...fields } = payload as Partial<CatDraft>;
      const photos = photoRows(id, photo_files, photo_urls);
      state.cats[index] = {
        ...state.cats[index],
        ...fields,
        photos: photos.length > 0 ? photos : state.cats[index].photos,
        updated_at: nowIso(),
      };
      save();
      return structuredClone(state.cats[index]);
    },

    async setStatus(id: string, status: Cat['status']) {
      await wait(200);
      const cat = state.cats.find((row) => row.id === id);
      if (!cat) throw new ApiError('Kucing tidak ditemukan.', 404);
      cat.status = status;
      cat.updated_at = nowIso();
      save();
      return structuredClone(cat);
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
      if (shouldFail()) throw serverError('Menu gagal dimuat.');
      return structuredClone(state.menus);
    },
    async create(payload: MenuDraft, file?: File | null) {
      await wait(280);
      const variants = Array.isArray(payload.variants) ? structuredClone(payload.variants) : [];
      const price =
        payload.price !== undefined
          ? payload.price
          : variants.length > 0
            ? Math.min(...variants.map((v) => v.price))
            : 0;
      const row: Menu = {
        ...payload,
        price,
        variants,
        is_best_seller: Boolean(payload.is_best_seller),
        image_url: fileUrl(file) ?? payload.image_url,
        id: uid('mn'),
        created_at: nowIso(),
        updated_at: nowIso(),
      };
      state.menus.push(row);
      save();
      return structuredClone(row);
    },
    async update(id: string, payload: Partial<MenuDraft>, file?: File | null) {
      await wait(260);
      const index = state.menus.findIndex((row) => row.id === id);
      if (index < 0) throw new ApiError('Menu tidak ditemukan.', 404);
      const current = state.menus[index];
      const nextVariants =
        payload.variants !== undefined ? structuredClone(payload.variants) : current.variants;
      const nextPrice =
        payload.price !== undefined
          ? payload.price
          : payload.variants !== undefined && nextVariants && nextVariants.length > 0
            ? Math.min(...nextVariants.map((v) => v.price))
            : current.price;
      state.menus[index] = {
        ...current,
        ...payload,
        price: nextPrice,
        variants: nextVariants ?? [],
        ...(file ? { image_url: fileUrl(file) } : {}),
        updated_at: nowIso(),
      };
      save();
      return structuredClone(state.menus[index]);
    },
    async remove(id: string) {
      await wait(220);
      state.menus = state.menus.filter((row) => row.id !== id);
      save();
      return { ok: true };
    },
    async toggleBestSeller(id: string, is_best_seller?: boolean) {
      await wait(220);
      const index = state.menus.findIndex((row) => row.id === id);
      if (index < 0) throw new ApiError('Menu tidak ditemukan.', 404);
      const current = state.menus[index];
      const nextValue =
        typeof is_best_seller === 'boolean' ? is_best_seller : !current.is_best_seller;
      state.menus[index] = { ...current, is_best_seller: nextValue, updated_at: nowIso() };
      save();
      return structuredClone(state.menus[index]);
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
      if (shouldFail()) throw serverError('Promo gagal dimuat.');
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
    async update(id: string, payload: Partial<Promo>, file?: File | null) {
      await wait(240);
      const index = state.promos.findIndex((row) => row.id === id);
      if (index < 0) throw new ApiError('Promo tidak ditemukan.', 404);
      state.promos[index] = {
        ...state.promos[index],
        ...payload,
        image_url: fileUrl(file) ?? payload.image_url ?? state.promos[index].image_url,
        updated_at: nowIso(),
      };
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
      if (shouldFail()) throw serverError('Artikel gagal dimuat.');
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
      if (shouldFail()) throw serverError('Artikel gagal dimuat.');
      // cuking-be menerima id atau slug.
      const found = state.articles.find((article) => article.slug === slug || article.id === slug);
      // Seperti cuking-be: draf hanya bisa dibuka pengelola.
      const isAdmin = state.users.find((u) => u.id === state.session)?.role === 'admin';
      if (!found || (found.status !== 'Terbit' && !isAdmin)) {
        throw new ApiError('Artikel tidak ditemukan.', 404);
      }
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
        focus_keyword: payload.focus_keyword ?? null,
        tags: payload.tags ?? [],
        is_noindex: payload.is_noindex ?? false,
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
      // Seperti cuking-be: alamat artikel yang pernah terbit dikunci.
      const locked = previous.status === 'Terbit' || Boolean(previous.published_at);
      if (locked && payload.slug && slugify(payload.slug) !== previous.slug) {
        throw new ApiError(
          'Article slug cannot be changed after the article has been published to preserve SEO links',
          400,
          null,
          'SLUG_LOCKED',
        );
      }
      const next: Article = {
        ...previous,
        ...payload,
        slug: locked || !payload.slug ? previous.slug : slugify(payload.slug),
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
    /** Disimpan sebagai data URL supaya gambar tetap tampil setelah halaman dimuat ulang. */
    async uploadContentImage(file: File) {
      await wait(400);
      if (file.size > 3 * 1024 * 1024) throw new ApiError('File too large', 400);
      const url = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Gambar gagal dibaca.'));
        reader.readAsDataURL(file);
      });
      return { url };
    },
  },

  quiz: {
    async submit(prefs: UserPreferencePayload): Promise<PreferenceResult> {
      await wait(760);
      if (shouldFail()) throw serverError('Perhitungan kecocokan gagal.');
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
          match_reasons: row.reasons,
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
      const saved = state.session ? state.screenings[state.session] : undefined;
      if (!saved) return null;
      // Hasil yang tersimpan sebelum alasan dipecah belum punya match_reasons, jadi dihitung ulang.
      const recommendations = saved.result.recommendations.map((item) => {
        const cat = state.cats.find((row) => row.id === item.cat.id);
        const reasons =
          cat && saved.preferences
            ? scoreCat(cat, saved.preferences as UserPreferencePayload).reasons
            : [];
        return { ...item, match_reasons: item.match_reasons ?? reasons };
      });
      return { ...saved, result: { ...saved.result, recommendations } };
    },
  },

  applications: {
    async formOptions(): Promise<AdoptionFormOptions> {
      await wait(80);
      return {
        occupations: [...OCCUPATIONS],
        adoption_reasons: ADOPTION_REASONS.map((item) => item.value),
      };
    },
    async create(payload: AdoptionApplicationPayload): Promise<AdoptionApplication> {
      await wait(520);
      const user = currentUser();
      if (!user) throw new ApiError('Masuk dulu untuk mengajukan adopsi.', 401);
      // Seperti cuking-be: pengajuan dari hasil screening hanya membawa recommendation_id.
      const fromRec = payload.recommendation_id
        ? state.screenings[user.id]?.result.recommendations.find(
            (rec) => rec.id === payload.recommendation_id,
          )
        : undefined;
      if (payload.recommendation_id && !fromRec) {
        throw new ApiError(
          'Recommendation is outdated. Please retake the screening.',
          400,
          null,
          'SCREENING_OUTDATED',
        );
      }
      const cat = state.cats.find((row) => row.id === (fromRec?.cat.id ?? payload.cat_id));
      if (!cat) throw new ApiError('Kucing tidak ditemukan.', 404);
      if (cat.status !== 'Tersedia') {
        throw new ApiError(
          `Cat ${cat.name} is currently not available for adoption`,
          409,
          null,
          'CAT_NOT_AVAILABLE',
        );
      }
      // Seperti cuking-be: satu akun hanya boleh punya satu tiket aktif.
      const active = state.applications.filter(
        (row) => row.user_id === user.id && ACTIVE_TICKET.includes(row.status),
      );
      if (active.some((row) => row.cat_id === cat.id)) {
        throw new ApiError(
          'You already have an active adoption ticket for this cat',
          409,
          null,
          'DUPLICATE_TICKET',
        );
      }
      if (active.length >= 1) {
        throw new ApiError(
          `You already have an active adoption ticket (${active[0].ticket_code}). Only 1 active adoption request is allowed at a time.`,
          409,
          null,
          'ACTIVE_TICKET_LIMIT',
        );
      }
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
        ai_match_score: fromRec?.match_score ?? null,
        screening: fromRec ? screeningSummary(state.screenings[user.id]?.preferences) : null,
        ...evaluateRisk(fromRec ? state.screenings[user.id]?.preferences : null, payload),
        status: 'Menunggu Konfirmasi WA',
        ticket_code: `ADP-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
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
        source: 'live',
      };
      state.applications.unshift(row);
      save();
      return structuredClone(row);
    },

    async list(status?: ApplicationStatus | 'semua'): Promise<AdoptionApplication[]> {
      await wait(300);
      if (shouldFail()) throw serverError('Pengajuan gagal dimuat.');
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
      const current = state.applications[index];
      const next = update.status ?? current.status;
      const allowed = TICKET_TRANSITIONS[current.status];
      if (next !== current.status && allowed && !allowed.includes(next)) {
        throw new ApiError(
          `Cannot change status from ${current.status} to ${next}`,
          400,
          null,
          'INVALID_TRANSITION',
        );
      }
      if (next !== current.status) syncCatStatus(current.cat_id, next, current.id);
      state.applications[index] = {
        ...state.applications[index],
        status: next,
        admin_notes: update.admin_notes ?? state.applications[index].admin_notes,
        return_reason: update.return_reason ?? state.applications[index].return_reason,
        scheduled_interview_date:
          update.scheduled_interview_date ?? current.scheduled_interview_date ?? null,
        scheduled_interview_time:
          update.scheduled_interview_time ?? current.scheduled_interview_time ?? null,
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
      if (!CANCELLABLE_TICKET.includes(row.status)) {
        throw new ApiError('Ticket can no longer be cancelled.', 400);
      }
      syncCatStatus(row.cat_id, 'Dibatalkan', row.id);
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
        sentiment_label: sentimentOf(payload.rating),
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
        row.sentiment_label = sentimentOf(row.rating);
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
      if (shouldFail()) throw serverError('Ulasan gagal dimuat.');
      return structuredClone(state.feedback);
    },
    async summary(): Promise<FeedbackSummary> {
      await wait(160);
      return summarize(state.feedback);
    },
  },

  screeningReviews: {
    async create(payload: { preference_id?: string; rating: number; comment: string }) {
      await wait(340);
      const user = state.users.find((row) => row.id === state.session);
      if (!user) throw new ApiError('Masuk dulu.', 401);
      const preference_id =
        payload.preference_id ?? state.screenings[user.id]?.result.preference_id ?? '';
      if (
        state.screeningReviews.some(
          (row) => row.user_id === user.id && row.preference_id === preference_id,
        )
      ) {
        throw new ApiError('Sudah dinilai.', 409, null, 'DUPLICATE_MODEL_REVIEW');
      }
      const row = {
        id: uid('rev'),
        user_id: user.id,
        preference_id,
        reviewer_name: user.full_name,
        rating: payload.rating,
        comment: payload.comment,
        sentiment_label: sentimentOf(payload.rating),
        needs_review: false,
        created_at: nowIso(),
      };
      state.screeningReviews.unshift(row);
      save();
      return structuredClone(row) as ScreeningReview;
    },
    async mine(preferenceId: string): Promise<ScreeningReview | null> {
      await wait(120);
      return structuredClone(
        state.screeningReviews.find(
          (row) => row.user_id === state.session && row.preference_id === preferenceId,
        ) ?? null,
      );
    },
    async list(query: ScreeningReviewQuery = {}): Promise<Paginated<ScreeningReview>> {
      await wait(220);
      if (shouldFail()) throw serverError('Penilaian gagal dimuat.');
      const q = query.search?.trim().toLowerCase();
      const rows = state.screeningReviews.filter(
        (row) =>
          (!query.sentiment_label || row.sentiment_label === query.sentiment_label) &&
          (!query.needs_review || row.needs_review) &&
          (!q || `${row.reviewer_name} ${row.comment}`.toLowerCase().includes(q)),
      );
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      return structuredClone({
        items: rows.slice((page - 1) * limit, page * limit),
        total: rows.length,
        page,
        per_page: limit,
      });
    },
    async summary(): Promise<ScreeningReviewSummary> {
      await wait(160);
      return {
        ...summarize(state.screeningReviews),
        needs_review_count: state.screeningReviews.filter((row) => row.needs_review).length,
      };
    },
    async analyze(id: string) {
      await wait(400);
      const row = state.screeningReviews.find((item) => item.id === id);
      if (row) row.sentiment_label = sentimentOf(row.rating);
      save();
    },
    async remove(id: string) {
      await wait(200);
      state.screeningReviews = state.screeningReviews.filter((row) => row.id !== id);
      save();
    },
  },

  reservations: {
    async create(payload: ReservationDraft): Promise<Reservation> {
      await wait(420);
      const catMax = state.settings.cat_area_max_guests;
      if (
        /cat|kucing/i.test(payload.table_area ?? '') &&
        typeof catMax === 'number' &&
        catMax > 0 &&
        payload.guest_count > catMax
      ) {
        throw new ApiError(
          `Maksimal tamu untuk Catroom Area adalah ${catMax} orang.`,
          422,
          null,
          'CAT_AREA_MAX_GUESTS_EXCEEDED',
        );
      }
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
      if (shouldFail()) throw serverError('Reservasi gagal dimuat.');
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
      if (shouldFail()) throw serverError('Shelter gagal dimuat.');
      return structuredClone(state.shelters);
    },
    async create(payload: ShelterDraft, file?: File | null): Promise<Shelter> {
      await wait(280);
      const row: Shelter = {
        ...payload,
        address: payload.address ?? null,
        google_maps_url: payload.google_maps_url ?? null,
        donation_accounts: structuredClone(payload.donation_accounts ?? []),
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
      Object.assign(
        row,
        payload,
        payload.address !== undefined ? { address: payload.address ?? null } : {},
        payload.google_maps_url !== undefined
          ? { google_maps_url: payload.google_maps_url ?? null }
          : {},
        payload.donation_accounts !== undefined
          ? { donation_accounts: structuredClone(payload.donation_accounts ?? []) }
          : {},
        file ? { photo_url: fileUrl(file) } : {},
      );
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
        blob: new Blob(['name,story,contact_info,address,google_maps_url,is_active\n'], {
          type: 'text/csv',
        }),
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
      rows.forEach(([name, story, contact, address, mapsUrl, active]) =>
        state.shelters.unshift({
          id: uid('shl'),
          name,
          story,
          contact_info: contact || null,
          address: address || null,
          google_maps_url: mapsUrl || null,
          donation_accounts: [],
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
      if (shouldFail()) throw serverError('Pengguna gagal dimuat.');
      const start = (page - 1) * limit;
      return {
        items: state.users.slice(start, start + limit).map(publicUser),
        total: state.users.length,
        page,
        per_page: limit,
      };
    },
    async all(): Promise<User[]> {
      await wait(240);
      if (shouldFail()) throw serverError('Pengguna gagal dimuat.');
      return state.users.map(publicUser);
    },
    async create(payload: UserDraft): Promise<User> {
      await wait(280);
      if (state.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
        throw new ApiError('Email sudah terdaftar.', 409, null, 'EMAIL_TAKEN');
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

  faqs: {
    async list(): Promise<Faq[]> {
      await wait(200);
      const admin = currentUser()?.role === 'admin';
      return structuredClone(
        state.faqs
          .filter((row) => admin || row.is_active)
          .sort((a, b) => a.display_order - b.display_order),
      );
    },
    async create(input: FaqDraft): Promise<Faq> {
      await wait(240);
      if (currentUser()?.role !== 'admin') throw new ApiError('Akses ditolak.', 403);
      const row = { ...input, id: uid('faq'), created_at: nowIso(), updated_at: nowIso() };
      state.faqs.push(row);
      save();
      return structuredClone(row);
    },
    async update(id: string, input: Partial<FaqDraft>): Promise<Faq> {
      await wait(220);
      if (currentUser()?.role !== 'admin') throw new ApiError('Akses ditolak.', 403);
      const row = state.faqs.find((item) => item.id === id);
      if (!row) throw new ApiError('FAQ tidak ditemukan.', 404);
      Object.assign(row, input, { updated_at: nowIso() });
      save();
      return structuredClone(row);
    },
    async remove(id: string) {
      await wait(200);
      if (currentUser()?.role !== 'admin') throw new ApiError('Akses ditolak.', 403);
      state.faqs = state.faqs.filter((row) => row.id !== id);
      save();
    },
  },

  knowledge: {
    async list(): Promise<Knowledge[]> {
      await wait(240);
      if (shouldFail()) throw serverError('Dokumen gagal dimuat.');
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
          pending_wa: open('Menunggu Konfirmasi WA').length,
          scheduled: open('Jadwal Wawancara Disepakati').length,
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
    async health(): Promise<SystemHealth> {
      return onlyLive();
    },
    async logs(query: { event?: string; ip?: string } = {}): Promise<SecurityLog[]> {
      await wait(240);
      if (shouldFail()) throw serverError('Log gagal dimuat.');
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
    async ask(message: string): Promise<ChatReply> {
      await wait(900);
      if (shouldFail()) {
        throw new ApiError(
          'Chatbot sedang tidak tersedia.',
          503,
          null,
          'CHATBOT_UNAVAILABLE',
          crypto.randomUUID(),
        );
      }
      const now = Date.now();
      while (chatSentAt.length > 0 && now - chatSentAt[0] > 60_000) chatSentAt.shift();
      if (chatSentAt.length >= 10) {
        throw new ApiError('Terlalu banyak pesan.', 429, null, 'CHATBOT_RATE_LIMITED');
      }
      chatSentAt.push(now);
      return answerChat(message.trim());
    },
  },

  whatsapp: {
    async status(): Promise<WhatsAppStatus> {
      await wait(220);
      if (shouldFail()) throw serverError('Gagal memeriksa status WhatsApp.');
      return structuredClone(mockWaStatus);
    },
    async reset(): Promise<WhatsAppStatus> {
      await wait(320);
      if (shouldFail()) throw serverError('Gagal mereset sesi WhatsApp.');
      mockWaStatus = {
        state: 'qr_ready',
        ready: false,
        has_qr: true,
        qr_data_url: MOCK_WA_QR_SVG,
        qr_generated_at: new Date().toISOString(),
        connected_number: null,
        pending_queue_count: 0,
        last_error: null,
      };
      return structuredClone(mockWaStatus);
    },
    async sendTest(body?: { to?: string; message?: string }) {
      await wait(300);
      if (shouldFail()) throw serverError('Gagal mengirim pesan tes.');
      if (!mockWaStatus.ready) {
        throw new ApiError(`WhatsApp client belum siap (state: ${mockWaStatus.state})`, 503);
      }
      return {
        to: body?.to?.trim() || state.settings.whatsapp_number,
        sent: true,
      };
    },
  },
};

const MOCK_WA_QR_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="#2c1d18">' +
      '<rect width="120" height="120" fill="#ffffff"/>' +
      '<rect x="10" y="10" width="32" height="32" rx="3"/><rect x="16" y="16" width="20" height="20" fill="#fff"/><rect x="21" y="21" width="10" height="10"/>' +
      '<rect x="78" y="10" width="32" height="32" rx="3"/><rect x="84" y="16" width="20" height="20" fill="#fff"/><rect x="89" y="21" width="10" height="10"/>' +
      '<rect x="10" y="78" width="32" height="32" rx="3"/><rect x="16" y="84" width="20" height="20" fill="#fff"/><rect x="21" y="89" width="10" height="10"/>' +
      '<rect x="52" y="16" width="10" height="10"/><rect x="52" y="34" width="10" height="10"/><rect x="64" y="25" width="8" height="8"/>' +
      '<rect x="16" y="52" width="10" height="10"/><rect x="34" y="52" width="10" height="10"/><rect x="52" y="52" width="16" height="16"/>' +
      '<rect x="78" y="52" width="12" height="12"/><rect x="98" y="52" width="12" height="12"/><rect x="52" y="78" width="10" height="10"/>' +
      '<rect x="72" y="78" width="18" height="10"/><rect x="96" y="78" width="14" height="14"/><rect x="60" y="96" width="18" height="14"/><rect x="86" y="98" width="24" height="12"/>' +
      '</svg>',
  );

let mockWaStatus: WhatsAppStatus = {
  state: 'ready',
  ready: true,
  has_qr: false,
  qr_data_url: null,
  qr_generated_at: null,
  connected_number: state.settings.whatsapp_number,
  pending_queue_count: 0,
  last_error: null,
};

export type MockApi = typeof mockApi;
