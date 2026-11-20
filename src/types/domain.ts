export type Role = 'adopter' | 'admin' | 'owner';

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
  is_simulated: boolean;
  created_at: string;
}

export interface Shelter {
  id: string;
  name: string;
  story: string;
  photo_url: string | null;
  contact_info: string | null;
  is_active: boolean;
}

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

export type PromoDraft = Pick<Promo, 'title' | 'image_url' | 'start_date' | 'end_date' | 'is_active'>;
