import type {
  AdoptionApplication,
  Article,
  Cat,
  CatAreaHtmPromo,
  CatAreaHtmPromoChoiceGroup,
  CatAreaHtmPromoChoiceOption,
  CatAreaHtmPromoMenuItem,
  CatAreaRule,
  CatPhoto,
  CatStatus,
  ChatReply,
  ChatSource,
  Feedback,
  Knowledge,
  Menu,
  MenuVariant,
  Promo,
  Recommendation,
  Reservation,
  RiskLevel,
  RiskReason,
  ScreeningSummary,
  Shelter,
  ShelterDonationAccount,
  SiteSettings,
  User,
  ScreeningReview,
  ServiceState,
  SystemHealth,
} from '@/types/domain';
import { CAT_CARE_AREAS, CAT_HOUSINGS, FAQ_CATEGORIES } from '@/types/domain';
import type { Faq, FaqCategory } from '@/types/domain';
import { dateOnly } from '@/lib/format';

/** Balasan cuking-be diterjemahkan ke bentuk domain di sini, jadi komponen tidak tahu asalnya. */

type Be = Record<string, unknown>;

const str = (value: unknown): string => (typeof value === 'string' ? value : '');
const strOrNull = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value : null;
const dateOrNull = (value: unknown): string | null =>
  typeof value === 'string' && value ? dateOnly(value) : null;
const numOrNull = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value))) {
    return Number(value);
  }
  return null;
};
/** cuking-be menyimpan skor kecocokan 0 sampai 1 (decimal 5,4); antarmuka memakai 0 sampai 100. */
const percent = (value: unknown): number | null => {
  const score = numOrNull(value);
  if (score === null) return null;
  return score <= 1 ? Math.round(score * 1000) / 10 : score;
};
/** Kolom multi-label cuking-be tersimpan sebagai "Rumah tapak; Apartemen". */
const labels = <T extends string>(value: unknown, allowed: readonly T[]): T[] => {
  const parts = Array.isArray(value)
    ? value.map(String)
    : typeof value === 'string'
      ? value.split(/[;,]/)
      : [];
  return parts.map((part) => part.trim()).filter((part): part is T => allowed.includes(part as T));
};
const yesNo = (value: unknown): 'Ya' | 'Tidak' | null =>
  value === 'Ya' || value === 'Tidak' ? value : null;
const arr = (value: unknown): Be[] => (Array.isArray(value) ? (value as Be[]) : []);

const FE_STATUS: Record<string, CatStatus> = {
  Tersedia: 'Tersedia',
  Diadopsi: 'Diadopsi',
  'Dalam proses': 'Dalam proses',
  'Tidak Tersedia': 'Hanya di Kafe',
};

export const catStatusFromBe = (status: unknown): CatStatus =>
  FE_STATUS[str(status)] ?? 'Hanya di Kafe';

const personalityFromBe = (row: Be): string[] => {
  const tags: string[] = [];
  if (str(row.compatible_with_kids) === 'Ya') tags.push('Ramah anak');
  if (str(row.compatible_with_cats) === 'Ya') tags.push('Bisa dengan kucing lain');
  if (str(row.requires_cat_companion) === 'Ya') tags.push('Butuh teman kucing');
  if (str(row.needs_regular_play) === 'Ya') tags.push('Suka bermain');
  if (str(row.energy_level) === 'Tinggi') tags.push('Aktif');
  if (str(row.energy_level) === 'Rendah') tags.push('Kalem');
  if (str(row.req_experience) === 'Pemula') tags.push('Cocok pemula');
  return [...new Set(tags)].slice(0, 5);
};

const photosFromBe = (row: Be): CatPhoto[] => {
  const photos = arr(row.photos).map((photo, index) => ({
    id: str(photo.id) || `photo-${index}`,
    cat_id: str(photo.cat_id) || str(row.id),
    photo_url: str(photo.photo_url),
    is_primary: Boolean(photo.is_primary),
    display_order: numOrNull(photo.display_order) ?? index,
  }));
  const primary = strOrNull(row.photo_url);
  if (photos.length > 0) return photos;
  return primary
    ? [
        {
          id: 'primary',
          cat_id: str(row.id),
          photo_url: primary,
          is_primary: true,
          display_order: 0,
        },
      ]
    : [];
};

export function catFromBe(row: Be): Cat {
  const birthYear = numOrNull(row.birth_year);
  const ageCategory = str(row.age_category) || 'Dewasa';
  const createdAt = str(row.created_at);
  return {
    id: str(row.id),
    shelter_id: strOrNull(row.shelter_id),
    name: str(row.name),
    age_display: `${ageCategory}${birthYear ? `, lahir ${birthYear}` : ''}`,
    age_months: null,
    age_category: ageCategory as Cat['age_category'],
    gender: str(row.gender) === 'Jantan' ? 'Jantan' : 'Betina',
    story: strOrNull(row.story),
    personality_tags: personalityFromBe(row),
    health_notes: strOrNull(row.care_needs),
    status: catStatusFromBe(row.status),
    is_vaccinated: null,
    is_sterilized: null,
    is_hypoallergenic: null,
    energy_score: null,
    sociability_score: numOrNull(row.friendliness_score),
    is_simulated: Boolean(row.is_simulated),
    created_at: createdAt,
    updated_at: str(row.updated_at) || createdAt,
    photos: photosFromBe(row),
    shelter: null,
    cat_code: str(row.cat_code) || undefined,
    birth_year: birthYear ?? undefined,
    weight_kg: numOrNull(row.weight_kg),
    care_needs: strOrNull(row.care_needs),
    energy_level:
      str(row.energy_level) === 'Rendah' || str(row.energy_level) === 'Tinggi'
        ? (str(row.energy_level) as 'Rendah' | 'Tinggi')
        : null,
    friendliness_score: numOrNull(row.friendliness_score),
    is_in_cafe: str(row.is_in_cafe) === 'Tidak' ? 'Tidak' : 'Ya',
    shelter_name: strOrNull(row.shelter_name),
    compatible_with_kids: yesNo(row.compatible_with_kids),
    compatible_with_cats: yesNo(row.compatible_with_cats),
    requires_cat_companion: yesNo(row.requires_cat_companion),
    needs_regular_play: yesNo(row.needs_regular_play),
    req_experience:
      str(row.req_experience) === 'Pemula' || str(row.req_experience) === 'Berpengalaman'
        ? (str(row.req_experience) as 'Pemula' | 'Berpengalaman')
        : null,
    req_housing: labels(row.req_housing, CAT_HOUSINGS),
    req_care_area: labels(row.req_care_area, CAT_CARE_AREAS),
    scratching_score: numOrNull(row.scratching_score),
    biting_score: numOrNull(row.biting_score),
    deceased_date: dateOrNull(row.deceased_date),
  };
}

function variantsFromBe(value: unknown): MenuVariant[] {
  let raw = value;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      raw = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(raw)) return [];
  const items: MenuVariant[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Be;
    const label = str(item.label).trim();
    const price = numOrNull(item.price);
    if (!label || price === null || !Number.isInteger(price) || price < 0) continue;
    items.push({ label, price });
  }
  return items;
}

export function menuFromBe(row: Be): Menu {
  return {
    id: str(row.id),
    name: str(row.name),
    category: str(row.category),
    price: numOrNull(row.price) ?? 0,
    variants: variantsFromBe(row.variants),
    is_available: row.is_available !== false,
    is_best_seller: Boolean(row.is_best_seller),
    description: strOrNull(row.description),
    image_url: firstImage(row),
    created_at: str(row.created_at),
    updated_at: str(row.updated_at) || str(row.created_at),
  };
}

const firstImage = (row: Be): string | null => {
  const urls = arr(row.image_urls);
  if (urls.length > 0) {
    const first = urls[0];
    return str(first.photo_url) || str(first.url) || str(first) || null;
  }
  return strOrNull(row.image_url) ?? strOrNull(row.cover_image_url);
};

export function promoFromBe(row: Be): Promo {
  return {
    id: str(row.id),
    title: str(row.title),
    image_url: firstImage(row) ?? '',
    start_date: dateOnly(str(row.start_date)),
    end_date: dateOnly(str(row.end_date)),
    is_active: row.is_active !== false,
    description: strOrNull(row.description),
    created_at: str(row.created_at),
    updated_at: str(row.updated_at) || str(row.created_at),
  };
}

/** HTML artikel diubah jadi baris kosong, bukan dibuang, supaya paragraf tetap terpisah. */
function htmlToText(value: string): string {
  if (!value.includes('<')) return value;
  return value
    .replace(/<\s*br\s*\/?\s*>/gi, '\n')
    .replace(/<\s*\/\s*(p|div|h[1-6]|blockquote)\s*>/gi, '\n\n')
    .replace(/<\s*li[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function articleFromBe(row: Be): Article {
  const status = str(row.status) === 'Draft' ? 'Draf' : 'Terbit';
  return {
    id: str(row.id),
    author_id: strOrNull(row.author_id),
    title: str(row.title),
    slug: str(row.slug),
    cover_image_url: firstImage(row),
    excerpt: strOrNull(row.excerpt) ? htmlToText(str(row.excerpt)) : null,
    // Isi dibiarkan apa adanya supaya format HTML tidak hilang saat admin menyimpan ulang.
    // Halaman artikel merendernya lewat ArticleBody.
    content: str(row.content),
    status,
    meta_title: strOrNull(row.meta_title),
    meta_description: strOrNull(row.meta_description),
    focus_keyword: strOrNull(row.focus_keyword),
    tags: Array.isArray(row.tags) ? row.tags.map(String).filter(Boolean) : [],
    is_noindex: row.is_noindex === true || row.is_noindex === 'true',
    published_at: strOrNull(row.published_at),
    created_at: str(row.created_at),
    updated_at: str(row.updated_at) || str(row.created_at),
  };
}

export const articleStatusToBe = (status: Article['status']) =>
  status === 'Draf' ? 'Draft' : 'Published';

function donationAccountsFromBe(value: unknown): ShelterDonationAccount[] {
  let raw = value;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      raw = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(raw)) return [];
  const accounts: ShelterDonationAccount[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Be;
    const bank_name = str(item.bank_name).trim();
    const account_number = str(item.account_number).trim();
    const account_name = str(item.account_name).trim();
    if (!bank_name || !account_number || !account_name) continue;
    accounts.push({ bank_name, account_number, account_name });
  }
  return accounts;
}

export function shelterFromBe(row: Be): Shelter {
  return {
    id: str(row.id),
    name: str(row.name),
    story: str(row.story),
    photo_url: strOrNull(row.photo_url) ?? firstImage(row),
    contact_info: strOrNull(row.contact_info),
    address: strOrNull(row.address),
    google_maps_url: strOrNull(row.google_maps_url),
    donation_accounts: donationAccountsFromBe(row.donation_accounts),
    is_active: row.is_active !== false,
  };
}

function htmPromosFromBe(value: unknown): CatAreaHtmPromo[] {
  let raw = value;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      raw = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(raw)) return [];
  const items: CatAreaHtmPromo[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Be;
    const title = str(item.title).trim();
    if (!title) continue;
    const rawQty = numOrNull(item.htm_quantity);
    const htm_quantity = rawQty !== null && Number.isInteger(rawQty) && rawQty >= 1 ? rawQty : 1;
    const rawPrice = numOrNull(item.price);
    const price = rawPrice !== null && rawPrice >= 0 ? Math.trunc(rawPrice) : null;
    const menuItems: CatAreaHtmPromoMenuItem[] = [];
    if (Array.isArray(item.items)) {
      for (const rawMenuItem of item.items) {
        if (!rawMenuItem || typeof rawMenuItem !== 'object') continue;
        const m = rawMenuItem as Be;
        const menu_id = str(m.menu_id).trim();
        const qty = numOrNull(m.quantity);
        if (!menu_id || qty === null || qty < 1) continue;
        menuItems.push({
          menu_id,
          variant_label: strOrNull(m.variant_label),
          quantity: Math.trunc(qty),
          name: strOrNull(m.name),
          category: strOrNull(m.category),
          unit_price: numOrNull(m.unit_price),
          subtotal: numOrNull(m.subtotal),
          is_available: Boolean(m.is_available),
          image_url: strOrNull(m.image_url),
        });
      }
    }
    const choiceGroups: CatAreaHtmPromoChoiceGroup[] = [];
    if (Array.isArray(item.choice_groups)) {
      for (const rawGroup of item.choice_groups) {
        if (!rawGroup || typeof rawGroup !== 'object') continue;
        const g = rawGroup as Be;
        const label = str(g.label).trim();
        if (!label) continue;
        const rawPick = numOrNull(g.pick_count);
        const pick_count = rawPick !== null && Number.isInteger(rawPick) && rawPick >= 1 ? rawPick : 1;
        const options: CatAreaHtmPromoChoiceOption[] = [];
        if (Array.isArray(g.options)) {
          for (const rawOpt of g.options) {
            if (!rawOpt || typeof rawOpt !== 'object') continue;
            const o = rawOpt as Be;
            const menu_id = str(o.menu_id).trim();
            if (!menu_id) continue;
            options.push({
              menu_id,
              variant_label: strOrNull(o.variant_label),
              name: strOrNull(o.name),
              category: strOrNull(o.category),
              unit_price: numOrNull(o.unit_price),
              is_available: Boolean(o.is_available),
              image_url: strOrNull(o.image_url),
            });
          }
        }
        const rawMinSub = numOrNull(g.min_subtotal);
        const rawMaxSub = numOrNull(g.max_subtotal);
        choiceGroups.push({
          label,
          pick_count,
          min_subtotal: rawMinSub !== null ? Math.trunc(rawMinSub) : 0,
          max_subtotal: rawMaxSub !== null ? Math.trunc(rawMaxSub) : 0,
          options,
        });
      }
    }
    const rawHtmTotal = numOrNull(item.htm_total);
    const rawItemsTotal = numOrNull(item.items_total);
    const rawNormalPrice = numOrNull(item.normal_price);
    const rawNormalMin = numOrNull(item.normal_price_min);
    const rawNormalMax = numOrNull(item.normal_price_max);
    const rawSavings = numOrNull(item.savings);
    const rawSavingsMin = numOrNull(item.savings_min);
    const rawSavingsMax = numOrNull(item.savings_max);
    items.push({
      title,
      htm_quantity,
      price,
      htm_total: rawHtmTotal !== null ? Math.trunc(rawHtmTotal) : null,
      items_total: rawItemsTotal !== null ? Math.trunc(rawItemsTotal) : 0,
      normal_price: rawNormalPrice !== null ? Math.trunc(rawNormalPrice) : null,
      normal_price_min:
        rawNormalMin !== null
          ? Math.trunc(rawNormalMin)
          : rawNormalPrice !== null
            ? Math.trunc(rawNormalPrice)
            : null,
      normal_price_max:
        rawNormalMax !== null
          ? Math.trunc(rawNormalMax)
          : rawNormalPrice !== null
            ? Math.trunc(rawNormalPrice)
            : null,
      savings: rawSavings !== null ? Math.trunc(rawSavings) : 0,
      savings_min:
        rawSavingsMin !== null
          ? Math.trunc(rawSavingsMin)
          : rawSavings !== null
            ? Math.trunc(rawSavings)
            : 0,
      savings_max:
        rawSavingsMax !== null
          ? Math.trunc(rawSavingsMax)
          : rawSavings !== null
            ? Math.trunc(rawSavings)
            : 0,
      note: strOrNull(item.note),
      items: menuItems,
      choice_groups: choiceGroups,
    });
  }
  return items;
}

function catAreaRulesFromBe(value: unknown): CatAreaRule[] {
  let raw = value;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      raw = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(raw)) return [];
  const rules: CatAreaRule[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Be;
    const title = str(item.title).trim();
    if (!title) continue;
    rules.push({
      title,
      description: strOrNull(item.description),
    });
  }
  return rules;
}

export function siteFromBe(row: Be): SiteSettings {
  const hero = arr(row.hero_image_urls);
  return {
    id: str(row.id),
    cafe_name: str(row.cafe_name),
    tagline: strOrNull(row.tagline),
    hero_image_url:
      hero.length > 0 ? str(hero[0]) || strOrNull(str(hero[0])) : strOrNull(row.hero_image_url),
    logo_url: strOrNull(row.logo_url),
    address: str(row.address),
    opening_hours: str(row.opening_hours),
    whatsapp_number: str(row.whatsapp_number),
    adoption_whatsapp_number: strOrNull(row.adoption_whatsapp_number),
    instagram_handle: strOrNull(row.instagram_handle),
    google_maps_url: strOrNull(row.google_maps_url),
    email_contact: strOrNull(row.email_contact),
    chatbot_knowledge_base: strOrNull(row.chatbot_knowledge_base),
    default_meta_title: strOrNull(row.default_meta_title),
    default_meta_description: strOrNull(row.default_meta_description),
    cat_area_htm: numOrNull(row.cat_area_htm),
    cat_area_htm_promos: htmPromosFromBe(row.cat_area_htm_promos),
    cat_area_htm_note: strOrNull(row.cat_area_htm_note),
    cat_area_max_guests: numOrNull(row.cat_area_max_guests),
    cat_area_rules: catAreaRulesFromBe(row.cat_area_rules),
    updated_at: str(row.updated_at),
  };
}

export function feedbackFromBe(row: Be): Feedback {
  const label = str(row.sentiment_label);
  return {
    id: str(row.id),
    user_id: strOrNull(row.user_id),
    customer_name: str(row.customer_name),
    rating: numOrNull(row.rating) ?? 0,
    comment: strOrNull(row.comment),
    sentiment_label:
      label === 'Positif' || label === 'Netral' || label === 'Negatif'
        ? (label as Feedback['sentiment_label'])
        : null,
    is_simulated: Boolean(row.is_simulated),
    created_at: str(row.created_at),
  };
}

export function screeningReviewFromBe(row: Be): ScreeningReview {
  const base = feedbackFromBe(row);
  return {
    id: base.id,
    preference_id: str(row.preference_id),
    reviewer_name: str(row.reviewer_name) || 'Pengguna',
    rating: base.rating,
    comment: base.comment ?? '',
    sentiment_label: base.sentiment_label,
    needs_review: Boolean(row.needs_review),
    created_at: base.created_at,
  };
}

const serviceNames: [key: string, name: string][] = [
  ['database', 'Database'],
  ['redis', 'Redis'],
  ['ai_recommendation', 'AI rekomendasi'],
  ['ai_chatbot', 'AI chatbot'],
  ['ai_sentiment', 'AI sentimen'],
  ['whatsapp_webhook', 'Notifikasi WhatsApp'],
];

export function healthFromBe(row: Be): SystemHealth {
  const services = (row.services ?? {}) as Be;
  return {
    uptime_seconds: numOrNull(row.uptime) ?? 0,
    services: serviceNames
      .filter(([key]) => services[key] !== undefined)
      .map(([key, name]) => {
        // Database dan Redis berupa teks, layanan lain berupa objek { status }.
        const value = services[key];
        const state = typeof value === 'object' && value ? (value as Be).status : value;
        const known: ServiceState[] = ['connected', 'degraded', 'disconnected', 'unconfigured'];
        return { name, state: known.find((item) => item === state) ?? 'degraded' };
      }),
  };
}

export function userFromBe(row: Be): User {
  return {
    id: str(row.id),
    full_name: str(row.full_name),
    email: str(row.email),
    whatsapp_number: strOrNull(row.whatsapp_number),
    city_or_address: strOrNull(row.city_or_address),
    avatar_url: strOrNull(row.avatar_url),
    role: str(row.role) === 'admin' ? 'admin' : 'user',
    is_email_verified: row.is_email_verified !== false,
    is_simulated: Boolean(row.is_simulated),
    created_at: str(row.created_at),
    // Respons lama tanpa field ini dianggap punya kata sandi, seperti perilaku sebelumnya.
    has_password: row.has_password !== false,
    is_google_linked: Boolean(row.is_google_linked),
    google_email: strOrNull(row.google_email),
  };
}

export function knowledgeFromBe(row: Be): Knowledge {
  const tags = row.tags;
  return {
    id: str(row.id),
    title: str(row.title),
    category: (str(row.category) || 'FAQ & Umum') as Knowledge['category'],
    content: str(row.content),
    tags: Array.isArray(tags) ? tags.map((tag) => String(tag)) : [],
    is_active: row.is_active !== false,
    created_at: str(row.created_at),
    updated_at: str(row.updated_at) || str(row.created_at),
  };
}

const CHAT_STATUSES: ChatReply['status'][] = ['answered', 'no_context', 'out_of_scope'];

/** Hanya alamat di situs ini yang dijadikan tautan. Alamat luar atau aneh dibuang. */
function internalPath(value: unknown): string | null {
  const path = typeof value === 'string' ? value.trim() : '';
  return path.startsWith('/') && !path.startsWith('//') ? path : null;
}

/**
 * cuking-ai mengirim sumber tanpa url, hanya id berbentuk `{tabel}:{uuid}` dari
 * cuking-be (lihat rag.repository.js). Tabel yang punya halaman publik dipetakan ke
 * halamannya. Shelter dan basis pengetahuan tidak punya halaman, jadi tetap teks.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function pathFromSourceId(id: string): string | null {
  const [table, key = ''] = id.split(':', 2);
  switch (table) {
    case 'site_settings':
      return '/tentang';
    case 'menus':
    case 'promos':
      return '/menu';
    case 'articles':
      // Halaman artikel menerima id dan mengalihkan ke alamat slug.
      return UUID.test(key) ? `/artikel/${key}` : '/artikel';
    case 'cats':
      return UUID.test(key) ? `/adopsi/${key}` : '/adopsi';
    case 'cats_summary':
      return '/adopsi';
    case 'faqs':
      return '/#faq';
    default:
      return null;
  }
}

export function chatReplyFromBe(row: Be): ChatReply {
  const status = CHAT_STATUSES.find((value) => value === row.status) ?? 'no_context';
  const sources: ChatSource[] =
    status === 'answered' && Array.isArray(row.sources)
      ? (row.sources as Be[])
          .map((source) => ({
            id: str(source.id),
            title: str(source.title),
            url: internalPath(source.url) ?? pathFromSourceId(str(source.id)),
          }))
          .filter((source) => source.title)
      : [];
  return { status, answer: str(row.answer), sources };
}

export function reservationFromBe(row: Be): Reservation {
  return {
    id: str(row.id),
    reservation_code: str(row.reservation_code) || str(row.code),
    user_id: strOrNull(row.user_id),
    customer_name: str(row.customer_name),
    whatsapp_number: str(row.whatsapp_number),
    customer_email: strOrNull(row.customer_email),
    reservation_date: dateOnly(str(row.reservation_date)),
    reservation_time: str(row.reservation_time).slice(0, 5),
    guest_count: numOrNull(row.guest_count) ?? 1,
    table_area: strOrNull(row.table_area),
    special_requests: strOrNull(row.special_requests),
    status: (str(row.status) || 'Menunggu Konfirmasi') as Reservation['status'],
    table_number: strOrNull(row.table_number),
    admin_notes: strOrNull(row.admin_notes),
    created_at: str(row.created_at),
    updated_at: str(row.updated_at) || str(row.created_at),
    whatsapp_confirmation_url: strOrNull(row.whatsapp_confirmation_url) ?? undefined,
  };
}

function riskLevel(value: unknown): RiskLevel | null {
  return value === 'Aman' || value === 'Perlu Konfirmasi' || value === 'Red Flag' ? value : null;
}

/** Kolom jsonb biasanya sudah berupa larik, tapi baris lama bisa tersimpan sebagai teks JSON. */
function riskReasons(value: unknown): RiskReason[] {
  let list: unknown = value;
  if (typeof value === 'string') {
    try {
      list = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  return list
    .filter((item): item is Be => typeof item === 'object' && item !== null)
    .map((item): RiskReason => ({
      level: item.level === 'red' ? 'red' : 'yellow',
      field: str(item.field),
      message: str(item.message),
    }))
    .filter((item) => item.message);
}

const flag = (value: unknown): boolean | null =>
  value === null || value === undefined || value === ''
    ? null
    : Number(value) === 1 || value === true;

function screeningFromBe(value: unknown): ScreeningSummary | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Be;
  return {
    housing_type: strOrNull(row.housing_type),
    care_location: labels(row.care_location, ['Indoor', 'Semi-Outdoor', 'Outdoor'] as const),
    existing_cat_count: strOrNull(String(row.existing_cat_count ?? '')),
    has_children: flag(row.has_children),
    cat_experience: flag(row.cat_experience),
    daily_alone_hours: strOrNull(String(row.daily_alone_hours ?? '')),
  };
}

export function ticketFromBe(row: Be): AdoptionApplication {
  const created = str(row.created_at);
  const cat = (row.cat ?? {}) as Be;
  const status = str(row.status);
  return {
    id: str(row.id),
    user_id: str(row.user_id),
    cat_id: str(row.cat_id),
    cat_name: str(row.cat_name) || str(cat.name),
    cat_code: str(row.cat_code) || str(cat.cat_code) || undefined,
    preference_id: strOrNull(row.preference_id),
    applicant_name: str(row.applicant_name),
    whatsapp_number: str(row.whatsapp_number),
    city_or_address: str(row.city_or_address),
    question_3_answer: str(row.occupation),
    question_4_answer: strOrNull(row.adoption_reason),
    is_consent_agreed: Boolean(row.is_commitment_agreed),
    ai_match_score: percent(
      row.match_score ?? ((row.recommendation_summary ?? {}) as Be).match_score,
    ),
    status: (status || 'Menunggu Konfirmasi WA') as AdoptionApplication['status'],
    return_reason: strOrNull(row.return_reason),
    admin_notes: strOrNull(row.admin_notes),
    reviewed_at: strOrNull(row.reviewed_at),
    is_simulated: Boolean(row.is_simulated),
    created_at: created,
    updated_at: str(row.updated_at) || created,
    ticket_code: str(row.ticket_code) || undefined,
    occupation: strOrNull(row.occupation),
    adoption_reason: strOrNull(row.adoption_reason),
    financial_readiness:
      str(row.financial_readiness) === 'Ya' || str(row.financial_readiness) === 'Tidak'
        ? (str(row.financial_readiness) as 'Ya' | 'Tidak')
        : null,
    existing_cats_sterilized: strOrNull(
      row.existing_cats_sterilized,
    ) as AdoptionApplication['existing_cats_sterilized'],
    readiness_level: strOrNull(row.readiness_level),
    proposed_interview_date: dateOrNull(row.proposed_interview_date),
    proposed_interview_time: strOrNull(row.proposed_interview_time),
    scheduled_interview_date: dateOrNull(row.scheduled_interview_date),
    scheduled_interview_time: strOrNull(row.scheduled_interview_time),
    risk_level: riskLevel(row.risk_level),
    red_flag_reasons: riskReasons(row.red_flag_reasons),
    screening: screeningFromBe(row.preference_summary),
    whatsapp_confirmation_url: strOrNull(row.whatsapp_confirmation_url) ?? undefined,
    source: 'live',
  };
}

export function recommendationFromBe(row: Be): Recommendation {
  const cat = (row.cat ?? {}) as Be;
  const reasons = Array.isArray(row.match_reasons)
    ? row.match_reasons.map((item) => String(item)).filter(Boolean)
    : [];
  return {
    id: str(row.id) || undefined,
    cat: {
      id: str(cat.id) || str(row.cat_id),
      name: str(cat.name) || str(row.cat_name),
      photo_url: strOrNull(cat.photo_url) ?? strOrNull(row.cat_photo_url),
      age_category: (str(cat.age_category) ||
        str(row.cat_age_category) ||
        'Dewasa') as Recommendation['cat']['age_category'],
      gender: (str(cat.gender) || str(row.cat_gender)) === 'Jantan' ? 'Jantan' : 'Betina',
      status: catStatusFromBe(cat.status ?? row.cat_status),
      weight_kg: numOrNull(cat.weight_kg ?? row.cat_weight_kg),
      friendliness_score: numOrNull(cat.friendliness_score ?? row.cat_friendliness_score),
      energy_level: (() => {
        const level = str(cat.energy_level) || str(row.cat_energy_level);
        return level === 'Rendah' || level === 'Tinggi' ? level : null;
      })(),
      is_in_cafe: (str(cat.is_in_cafe) || str(row.cat_is_in_cafe)) === 'Tidak' ? 'Tidak' : 'Ya',
    },
    rank_order: numOrNull(row.rank_order) ?? 1,
    match_score: percent(row.match_score) ?? 0,
    match_reasons: reasons,
  };
}

export function faqFromBe(row: Be): Faq {
  const category = str(row.category);
  return {
    id: str(row.id),
    question: str(row.question),
    answer: str(row.answer),
    category: (FAQ_CATEGORIES as readonly string[]).includes(category)
      ? (category as FaqCategory)
      : 'Umum',
    display_order: numOrNull(row.display_order) ?? 0,
    is_active: row.is_active !== false,
    created_at: str(row.created_at),
    updated_at: str(row.updated_at) || str(row.created_at),
  };
}
