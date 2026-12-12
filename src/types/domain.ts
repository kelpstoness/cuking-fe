export type Role = 'user' | 'admin';

export type CatStatus = 'Tersedia' | 'Hanya di Kafe' | 'Diadopsi';

export type AgeCategory = 'Kitten' | 'Dewasa' | 'Senior';

export type ApplicationStatus = 'Baru' | 'Ditinjau' | 'Diterima' | 'Ditolak' | 'Dikembalikan';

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
}

export type UserDraft = Pick<User, 'full_name' | 'email' | 'role'> & {
  whatsapp_number?: string;
  city_or_address?: string;
  password?: string;
};

export interface Shelter {
  id: string;
  name: string;
  story: string;
  photo_url: string | null;
  contact_info: string | null;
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
  age_months: number;
  age_category: AgeCategory;
  gender: 'Jantan' | 'Betina';
  story: string | null;
  personality_tags: string[];
  health_notes: string | null;
  status: CatStatus;
  is_vaccinated: boolean;
  is_sterilized: boolean;
  is_hypoallergenic: boolean;
  energy_score: number;
  sociability_score: number;
  is_simulated: boolean;
  created_at: string;
  updated_at: string;
  photos: CatPhoto[];
  shelter?: Shelter | null;
}

export interface Menu {
  id: string;
  name: string;
  category: string;
  price: number;
  is_available: boolean;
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

export interface SiteSettings {
  id: string;
  cafe_name: string;
  tagline: string | null;
  hero_image_url: string | null;
  address: string;
  opening_hours: string;
  whatsapp_number: string;
  instagram_handle: string | null;
  default_meta_title: string | null;
  default_meta_description: string | null;
  updated_at: string;
}

export interface UserPreferencePayload {
  living_condition: string;
  allergy_status: string;
  family_permission: string;
  daily_free_time: string;
  cat_experience: string;
  preferred_traits: string[];
}

export interface Recommendation {
  cat: Cat;
  rank_order: number;
  match_score: number;
  match_reason: string;
}

export interface PreferenceResult {
  preference_id: string;
  recommendations: Recommendation[];
}

export interface AdoptionApplicationPayload {
  cat_id: string;
  applicant_name: string;
  whatsapp_number: string;
  city_or_address: string;
  question_3_answer: string;
  question_4_answer?: string;
  is_consent_agreed: boolean;
  preference_id?: string | null;
}

export interface AdoptionApplication {
  id: string;
  user_id: string;
  cat_id: string;
  cat_name: string;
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
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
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
  page?: number;
  per_page?: number;
}

export type CatDraft = Omit<Cat, 'id' | 'created_at' | 'updated_at' | 'photos' | 'shelter'> & {
  photo_url?: string;
};

export type MenuDraft = Pick<Menu, 'name' | 'category' | 'price' | 'is_available'>;

export type PromoDraft = Pick<
  Promo,
  'title' | 'image_url' | 'start_date' | 'end_date' | 'is_active'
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
  Pick<Reservation, 'status' | 'table_number' | 'admin_notes'>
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

export interface SecuritySummary {
  total_events: number;
  alert_count: number;
  event_counts: Record<string, number>;
  top_ips: { ip: string; count: number; last_seen: string; last_event: string }[];
}
