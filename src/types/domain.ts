export type Role = 'user' | 'admin';

/** 'Hanya di Kafe' sama dengan 'Tidak Tersedia' di cuking-be. 'Dalam proses' berarti ada tiket adopsi berjalan. */
export type CatStatus = 'Tersedia' | 'Dalam proses' | 'Hanya di Kafe' | 'Diadopsi';

export type YesNo = 'Ya' | 'Tidak';

export type AgeCategory = 'Kitten' | 'Remaja' | 'Dewasa' | 'Senior';

/** Status pengajuan adopsi: lima status mode contoh, tujuh status alur cuking-be. */
export type ApplicationStatus =
  | 'Ditolak'
  | 'Dikembalikan'
  | 'Menunggu Konfirmasi WA'
  | 'Jadwal Wawancara Disepakati'
  | 'Wawancara Selesai'
  | 'Disetujui (Diadopsi)'
  | 'Dibatalkan';

export type SentimentLabel = 'Positif' | 'Netral' | 'Negatif';

export interface User {
  id: string;
  full_name: string;
  email: string;
  whatsapp_number: string | null;
  city_or_address: string | null;
  avatar_url: string | null;
  role: Role;
  is_email_verified: boolean;
  is_simulated: boolean;
  created_at: string;
  /** Dari /auth/me. Akun yang dibuat lewat Google belum punya kata sandi. */
  has_password?: boolean;
  is_google_linked?: boolean;
  google_email?: string | null;
}

export type UserDraft = Pick<User, 'full_name' | 'email' | 'role'> & {
  whatsapp_number?: string;
  city_or_address?: string;
  password?: string;
};

export interface ShelterDonationAccount {
  bank_name: string;
  account_number: string;
  account_name: string;
}

export interface Shelter {
  id: string;
  name: string;
  story: string;
  photo_url: string | null;
  contact_info: string | null;
  address: string | null;
  google_maps_url: string | null;
  donation_accounts: ShelterDonationAccount[];
  is_active: boolean;
}

export type ShelterDraft = Omit<Shelter, 'id' | 'photo_url'> & { photo_url?: string | null };

export interface CatPhoto {
  id: string;
  cat_id: string;
  photo_url: string;
  is_primary: boolean;
  display_order: number;
}

export interface Cat {
  id: string;
  shelter_id: string | null;
  name: string;
  age_display: string;
  /** Null kalau sumbernya hanya tahun lahir, bukan tanggal lahir. */
  age_months: number | null;
  age_category: AgeCategory;
  gender: 'Jantan' | 'Betina';
  story: string | null;
  personality_tags: string[];
  health_notes: string | null;
  status: CatStatus;
  /** Null kalau backend tidak menyimpan kolomnya. */
  is_vaccinated: boolean | null;
  is_sterilized: boolean | null;
  is_hypoallergenic: boolean | null;
  energy_score: number | null;
  sociability_score: number | null;
  is_simulated: boolean;
  created_at: string;
  updated_at: string;
  photos: CatPhoto[];
  shelter?: Shelter | null;
  /** Kolom asli cuking-be. Dipakai kalau build memakai API live. */
  cat_code?: string;
  birth_year?: number;
  weight_kg?: number | null;
  care_needs?: string | null;
  energy_level?: 'Rendah' | 'Tinggi' | null;
  friendliness_score?: number | null;
  is_in_cafe?: YesNo | null;
  shelter_name?: string | null;
  compatible_with_kids?: YesNo | null;
  compatible_with_cats?: YesNo | null;
  requires_cat_companion?: YesNo | null;
  needs_regular_play?: YesNo | null;
  req_experience?: 'Pemula' | 'Berpengalaman' | null;
  req_housing?: CatHousing[];
  req_care_area?: CatCareArea[];
  scratching_score?: number | null;
  biting_score?: number | null;
  deceased_date?: string | null;
}

export const CAT_HOUSINGS = ['Rumah tapak', 'Apartemen'] as const;
export type CatHousing = (typeof CAT_HOUSINGS)[number];
export const CAT_CARE_AREAS = ['Indoor', 'Semi-Outdoor', 'Outdoor'] as const;
export type CatCareArea = (typeof CAT_CARE_AREAS)[number];

export interface MenuVariant {
  label: string;
  price: number;
}

export interface Menu {
  id: string;
  name: string;
  category: string;
  price: number;
  variants?: MenuVariant[];
  is_available: boolean;
  is_best_seller?: boolean;
  description?: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Promo {
  id: string;
  title: string;
  image_url: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  description?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: string;
  author_id: string | null;
  title: string;
  slug: string;
  cover_image_url: string | null;
  excerpt: string | null;
  content: string;
  status: 'Draf' | 'Terbit';
  meta_title: string | null;
  meta_description: string | null;
  /** Kata kunci target untuk panel SEO editor. Tidak tampil di halaman publik. */
  focus_keyword: string | null;
  /** Maksimal 10 tag, masing-masing maksimal 50 karakter (batas cuking-be). */
  tags: string[];
  /** true: artikel bisa dibuka lewat tautan, tapi tidak masuk sitemap dan diberi noindex. */
  is_noindex: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Feedback {
  id: string;
  user_id: string | null;
  customer_name: string;
  rating: number;
  comment: string | null;
  sentiment_label: SentimentLabel | null;
  is_simulated: boolean;
  created_at: string;
}

export interface FeedbackSummary {
  total_reviews: number;
  average_rating: number;
  positive_count: number;
  neutral_count: number;
  negative_count: number;
}

/** Penilaian pengguna atas hasil screening. cuking-be menerima satu per sesi screening. */
export interface ScreeningReview {
  id: string;
  preference_id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  sentiment_label: SentimentLabel | null;
  /** AI ragu dengan sentimennya, jadi perlu dibaca pengelola. */
  needs_review: boolean;
  created_at: string;
}

export interface ScreeningReviewSummary extends FeedbackSummary {
  needs_review_count: number;
}

export interface ScreeningReviewQuery {
  page?: number;
  limit?: number;
  sentiment_label?: SentimentLabel;
  needs_review?: boolean;
  search?: string;
}

/** Pilihan isian adopsi dari server, supaya nilainya selalu sama dengan validasi cuking-be. */
export interface AdoptionFormOptions {
  occupations: string[];
  adoption_reasons: string[];
}

export type ServiceState = 'connected' | 'degraded' | 'disconnected' | 'unconfigured';

export interface SystemHealth {
  uptime_seconds: number;
  services: { name: string; state: ServiceState }[];
}

export interface CatAreaHtmPromoMenuItem {
  menu_id: string;
  variant_label?: string | null;
  quantity: number;
  name?: string | null;
  category?: string | null;
  unit_price?: number | null;
  subtotal?: number | null;
  is_available?: boolean;
  image_url?: string | null;
}

export interface CatAreaHtmPromoChoiceOption {
  menu_id: string;
  variant_label?: string | null;
  name?: string | null;
  category?: string | null;
  unit_price?: number | null;
  is_available?: boolean;
  image_url?: string | null;
}

export interface CatAreaHtmPromoChoiceGroup {
  label: string;
  pick_count: number;
  min_subtotal?: number;
  max_subtotal?: number;
  options: CatAreaHtmPromoChoiceOption[];
}

export interface CatAreaHtmPromo {
  title: string;
  htm_quantity: number;
  price: number | null;
  htm_total?: number | null;
  items_total?: number;
  normal_price?: number | null;
  normal_price_min?: number | null;
  normal_price_max?: number | null;
  savings?: number;
  savings_min?: number;
  savings_max?: number;
  note: string | null;
  items: CatAreaHtmPromoMenuItem[];
  choice_groups?: CatAreaHtmPromoChoiceGroup[];
}

export interface CatAreaRule {
  title: string;
  description: string | null;
}

export interface SiteSettings {
  id: string;
  cafe_name: string;
  tagline: string | null;
  hero_image_url: string | null;
  /** Logo di email OTP dan notifikasi. Situs tetap memakai logo bawaan. */
  logo_url?: string | null;
  address: string;
  opening_hours: string;
  whatsapp_number: string;
  /** Nomor khusus urusan adopsi. Kosong berarti memakai nomor kafe. */
  adoption_whatsapp_number?: string | null;
  instagram_handle: string | null;
  google_maps_url?: string | null;
  email_contact?: string | null;
  /** Ringkasan untuk chatbot. Dokumen lengkap ada di basis pengetahuan. */
  chatbot_knowledge_base?: string | null;
  default_meta_title: string | null;
  default_meta_description: string | null;
  /** HTM normal Catroom Area dalam rupiah. */
  cat_area_htm?: number | null;
  /** Daftar paket promo HTM Catroom Area. */
  cat_area_htm_promos?: CatAreaHtmPromo[];
  /** Catatan singkat HTM Catroom Area (durasi, syarat, dsb.). */
  cat_area_htm_note?: string | null;
  /** Batas maksimal tamu per reservasi untuk Catroom Area (1 sampai 30). */
  cat_area_max_guests?: number | null;
  /** Daftar peraturan masuk Catroom Area. */
  cat_area_rules?: CatAreaRule[];
  updated_at: string;
}

/** Jawaban screening untuk POST /adoptions/preferences. Nama field ikut schema BE. */
export interface UserPreferencePayload {
  housing_type: 'Rumah tapak' | 'Apartemen' | 'Kontrakan' | 'Kost';
  care_location: ('Indoor' | 'Semi-Outdoor' | 'Outdoor')[];
  existing_cat_count: '0' | '1-2' | '3-5' | '>5';
  has_children: 0 | 1;
  cat_experience: 0 | 1;
  daily_alone_hours: '0-4' | '5-8' | '>8';
  pref_friendly: 1 | 2 | 3 | 4 | 5;
  pref_energy: 1 | 2;
  pref_gender: 'Jantan' | 'Betina' | 'Tidak Ada';
  pref_age: 'Kitten' | 'Remaja' | 'Dewasa' | 'Tidak Ada';
}

/** Ringkasan kucing di balasan rekomendasi BE. */
export interface RecommendedCat {
  id: string;
  name: string;
  photo_url: string | null;
  age_category: AgeCategory;
  gender: 'Jantan' | 'Betina';
  status: CatStatus;
  weight_kg?: number | null;
  friendliness_score?: number | null;
  energy_level?: 'Rendah' | 'Tinggi' | null;
  is_in_cafe?: 'Ya' | 'Tidak' | null;
}

export interface Recommendation {
  id?: string;
  cat: RecommendedCat;
  rank_order: number;
  match_score: number;
  /** Bisa beberapa kalimat pendek (cuking-be) atau satu paragraf (cuking-ai). */
  match_reasons: string[];
}

export interface PreferenceResult {
  preference_id: string;
  recommendations: Recommendation[];
}

/** Payload POST /adoptions/tickets. Pilih cat_id atau recommendation_id. */
export interface AdoptionApplicationPayload {
  cat_id?: string;
  recommendation_id?: string;
  applicant_name: string;
  whatsapp_number: string;
  city_or_address: string;
  financial_readiness: 'Ya' | 'Tidak';
  existing_cats_sterilized: 'Sudah' | 'Belum' | 'Tidak punya';
  occupation: string;
  adoption_reason: string;
  readiness_level: 'Sangat siap' | 'Jangka dekat' | 'Masih jauh' | 'Tidak Siap';
  is_commitment_agreed: true;
}

export interface AdoptionApplication {
  id: string;
  user_id: string;
  cat_id: string;
  cat_name: string;
  /** Kode kucing (BK001) untuk alamat profil yang rapi. */
  cat_code?: string;
  preference_id: string | null;
  applicant_name: string;
  whatsapp_number: string;
  city_or_address: string;
  question_3_answer: string;
  question_4_answer: string | null;
  is_consent_agreed: boolean;
  ai_match_score: number | null;
  status: ApplicationStatus;
  return_reason: string | null;
  admin_notes: string | null;
  reviewed_at: string | null;
  is_simulated: boolean;
  created_at: string;
  updated_at: string;
  /** Kolom tiket cuking-be. */
  ticket_code?: string;
  occupation?: string | null;
  adoption_reason?: string | null;
  financial_readiness?: 'Ya' | 'Tidak' | null;
  existing_cats_sterilized?: 'Sudah' | 'Belum' | 'Tidak punya' | null;
  readiness_level?: string | null;
  /** Dari POST /adoptions/tickets: tautan wa.me ke nomor adopsi, sudah berisi kode tiket. */
  whatsapp_confirmation_url?: string;
  proposed_interview_date?: string | null;
  proposed_interview_time?: string | null;
  scheduled_interview_date?: string | null;
  scheduled_interview_time?: string | null;
  /** Penilaian otomatis cuking-be saat tiket dibuat. */
  risk_level?: RiskLevel | null;
  red_flag_reasons?: RiskReason[];
  /** Jawaban screening yang dipakai saat tiket dibuat (preference_summary di cuking-be). */
  screening?: ScreeningSummary | null;
  source?: 'mock' | 'live';
}

export interface ScreeningSummary {
  housing_type: string | null;
  care_location: string[];
  existing_cat_count: string | null;
  has_children: boolean | null;
  cat_experience: boolean | null;
  daily_alone_hours: string | null;
}

export type RiskLevel = 'Aman' | 'Perlu Konfirmasi' | 'Red Flag';

export interface RiskReason {
  level: 'red' | 'yellow';
  field: string;
  message: string;
}

export type ChatStatus = 'answered' | 'no_context' | 'out_of_scope';

/** Rujukan jawaban chatbot. `url` hanya diisi untuk alamat di situs ini. */
export interface ChatSource {
  id: string;
  title: string;
  url: string | null;
}

export interface ChatReply {
  status: ChatStatus;
  answer: string;
  sources: ChatSource[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  status?: ChatStatus;
  sources?: ChatSource[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
}

export interface CatQuery {
  q?: string;
  status?: CatStatus | 'semua';
  gender?: 'Jantan' | 'Betina' | 'semua';
  age_category?: AgeCategory | 'semua';
  personality?: string;
  sort?: 'terbaru' | 'nama' | 'cocok';
  is_in_cafe?: YesNo;
  shelter_id?: string;
  /** Hanya untuk admin: ikut tampilkan kucing yang sudah wafat. */
  include_deceased?: boolean;
  page?: number;
  per_page?: number;
}

export type CatDraft = Omit<Cat, 'id' | 'created_at' | 'updated_at' | 'photos' | 'shelter'> & {
  /** Diisi hanya kalau urutan atau daftar foto berubah. Foto pertama jadi foto utama. */
  photo_urls?: string[];
  /** Berkas baru menggantikan semua foto lama; cuking-be tidak bisa menambah satu per satu. */
  photo_files?: File[];
};

export type MenuDraft = Pick<
  Menu,
  | 'name'
  | 'category'
  | 'is_available'
  | 'is_best_seller'
  | 'description'
  | 'image_url'
  | 'variants'
> & { price?: number };

export type PromoDraft = Pick<
  Promo,
  'title' | 'image_url' | 'start_date' | 'end_date' | 'is_active' | 'description'
>;

export const RESERVATION_STATUSES = [
  'Menunggu Konfirmasi',
  'Dikonfirmasi',
  'Selesai',
  'Dibatalkan',
  'Tidak Hadir',
] as const;

export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

export interface Reservation {
  id: string;
  reservation_code: string;
  user_id: string | null;
  customer_name: string;
  whatsapp_number: string;
  customer_email: string | null;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  table_area: string | null;
  special_requests: string | null;
  status: ReservationStatus;
  table_number: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  /** Hanya ada di balasan saat reservasi dibuat. */
  whatsapp_confirmation_url?: string;
}

export interface ReservationDraft {
  customer_name: string;
  whatsapp_number: string;
  customer_email?: string;
  reservation_date: string;
  reservation_time: string;
  guest_count: number;
  table_area?: string;
  special_requests?: string;
}

export interface ReservationQuery {
  status?: ReservationStatus | 'semua';
  reservation_date?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export type ReservationUpdate = Partial<
  Pick<
    Reservation,
    | 'status'
    | 'table_number'
    | 'admin_notes'
    | 'reservation_date'
    | 'reservation_time'
    | 'guest_count'
    | 'table_area'
  >
>;

export const KNOWLEDGE_CATEGORIES = [
  'FAQ & Umum',
  'Aturan Kafe',
  'Panduan Adopsi',
  'Event',
  'Operasional',
] as const;

export type KnowledgeCategory = (typeof KNOWLEDGE_CATEGORIES)[number];

export interface Knowledge {
  id: string;
  title: string;
  category: KnowledgeCategory;
  content: string;
  tags: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type KnowledgeDraft = Pick<
  Knowledge,
  'title' | 'category' | 'content' | 'tags' | 'is_active'
>;

export const SECURITY_EVENTS = [
  'SUSPICIOUS_PROBE',
  'AUTH_FAILED',
  'RATE_LIMIT_EXCEEDED',
  'ACCESS_FORBIDDEN',
  'REFRESH_TOKEN_REUSE',
] as const;

export interface SecurityLog {
  timestamp: string;
  level: 'warn' | 'error';
  event: string;
  ip: string;
  method: string;
  url: string;
  status: number;
  strikes_15m: number;
  message: string;
}

/** GET /dashboard/summary: hitungan dari database, tidak terbatas satu halaman. */
export interface DashboardSummary {
  cats: { total: number; available: number; in_process: number; adopted: number };
  adoptions: {
    pending_wa: number;
    scheduled: number;
    interview_done: number;
    red_flag_active: number;
  };
  feedbacks: { total: number; average_rating: number };
}

export interface SecuritySummary {
  total_events: number;
  alert_count: number;
  event_counts: Record<string, number>;
  top_ips: { ip: string; count: number; last_seen: string; last_event: string }[];
}

/** Isian admin untuk PATCH /adoptions/tickets/:id. */
export interface TicketUpdate {
  /** Kosong berarti status tetap, misalnya saat hanya menyimpan catatan. */
  status?: ApplicationStatus;
  admin_notes?: string;
  return_reason?: string;
  scheduled_interview_date?: string;
  scheduled_interview_time?: string;
}

/** Urutan status tiket yang diterima cuking-be. Di luar daftar ini ditolak 400. */
export const TICKET_TRANSITIONS: Partial<Record<ApplicationStatus, ApplicationStatus[]>> = {
  'Menunggu Konfirmasi WA': ['Jadwal Wawancara Disepakati', 'Ditolak', 'Dibatalkan'],
  'Jadwal Wawancara Disepakati': ['Wawancara Selesai', 'Ditolak', 'Dibatalkan'],
  'Wawancara Selesai': ['Disetujui (Diadopsi)', 'Ditolak'],
  'Disetujui (Diadopsi)': ['Dikembalikan'],
  Ditolak: [],
  Dibatalkan: [],
  Dikembalikan: [],
};

/** Status yang masih boleh dibatalkan sendiri oleh pemohon. */
export const CANCELLABLE_TICKET: ApplicationStatus[] = [
  'Menunggu Konfirmasi WA',
  'Jadwal Wawancara Disepakati',
];

/** Tiket yang masih menunggu tindakan pengelola. Dipakai lencana sidebar dan dashboard. */
export const ACTIVE_TICKET: ApplicationStatus[] = [
  'Menunggu Konfirmasi WA',
  'Jadwal Wawancara Disepakati',
  'Wawancara Selesai',
];

export interface LatestScreening {
  preferences: UserPreferencePayload | null;
  result: PreferenceResult;
  /** Waktu screening disimpan. Null kalau server tidak mengirimnya. */
  screened_at: string | null;
}

/** Kategori FAQ yang diterima cuking-be (faq.validation.js). */
export const FAQ_CATEGORIES = ['Umum', 'Adopsi', 'Kafe & Reservasi', 'Catroom'] as const;
export type FaqCategory = (typeof FAQ_CATEGORIES)[number];

export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: FaqCategory;
  /** Urutan tampil, kecil lebih dulu. */
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type FaqDraft = Pick<
  Faq,
  'question' | 'answer' | 'category' | 'display_order' | 'is_active'
>;

export interface WhatsAppStatus {
  state: string;
  ready: boolean;
  has_qr: boolean;
  qr_data_url: string | null;
  qr_generated_at: string | null;
  connected_number: string | null;
  pending_queue_count: number;
  last_error: string | null;
}
