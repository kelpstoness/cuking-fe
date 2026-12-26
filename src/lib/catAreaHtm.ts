import { rupiah } from '@/lib/format';
import type { SiteSettings } from '@/types/domain';

export interface CatAreaHtmPromoDisplay {
  title: string;
  htmQuantity: number;
  priceLabel: string | null;
  normalPriceLabel: string | null;
  savingsLabel: string | null;
  includes: string[];
  note: string | null;
}

export interface CatAreaHtm {
  priceLabel: string | null;
  promos: CatAreaHtmPromoDisplay[];
  note: string | null;
  summary: string;
}

const formatFee = (value: number) => (value === 0 ? 'Gratis' : rupiah(value));

export function parseCatAreaHtm(settings: SiteSettings | undefined): CatAreaHtm | null {
  if (!settings) return null;
  const normal =
    typeof settings.cat_area_htm === 'number' && Number.isFinite(settings.cat_area_htm)
      ? settings.cat_area_htm
      : null;

  const promos: CatAreaHtmPromoDisplay[] = [];
  for (const item of settings.cat_area_htm_promos ?? []) {
    const title = item.title?.trim();
    if (!title) continue;
    const htmQuantity =
      Number.isInteger(item.htm_quantity) && item.htm_quantity >= 1 ? item.htm_quantity : 1;
    const explicitPrice =
      typeof item.price === 'number' && Number.isFinite(item.price) ? item.price : null;
    const normalPrice =
      typeof item.normal_price === 'number' && Number.isFinite(item.normal_price)
        ? item.normal_price
        : null;
    if (explicitPrice !== null && explicitPrice < 0) continue;

    const effectivePrice = explicitPrice ?? normalPrice;
    const priceLabel = effectivePrice !== null ? formatFee(Math.trunc(effectivePrice)) : null;
    const savings =
      typeof item.savings === 'number' && Number.isFinite(item.savings) && item.savings > 0
        ? Math.trunc(item.savings)
        : normalPrice !== null && effectivePrice !== null && normalPrice > effectivePrice
          ? Math.trunc(normalPrice - effectivePrice)
          : 0;
    const normalPriceLabel =
      savings > 0 && normalPrice !== null ? formatFee(Math.trunc(normalPrice)) : null;
    const savingsLabel = savings > 0 ? `Hemat ${rupiah(savings)}` : null;

    const namedItems = (item.items ?? []).filter((entry) => entry.name?.trim());
    const includes =
      htmQuantity > 1 || namedItems.length > 0
        ? [
            `${htmQuantity}x HTM`,
            ...namedItems.map((entry) =>
              entry.variant_label
                ? `${entry.quantity}x ${entry.name} (${entry.variant_label})`
                : `${entry.quantity}x ${entry.name}`,
            ),
          ]
        : [];

    promos.push({
      title,
      htmQuantity,
      priceLabel,
      normalPriceLabel,
      savingsLabel,
      includes,
      note: item.note?.trim() || null,
    });
  }

  const note = settings.cat_area_htm_note?.trim() || null;

  if (normal === null && promos.length === 0 && !note) return null;

  const priceLabel = normal !== null ? formatFee(normal) : null;
  const normalPart = priceLabel ? (promos.length > 0 ? `Normal ${priceLabel}` : priceLabel) : null;
  const promoPart =
    promos.length > 0
      ? promos
          .map((item) => {
            const head = item.priceLabel ? `${item.title} ${item.priceLabel}` : item.title;
            const detail = [...item.includes, item.savingsLabel, item.note]
              .filter(Boolean)
              .join(', ');
            return detail ? `${head} (${detail})` : head;
          })
          .join(', ')
      : null;
  const summary = [normalPart, promoPart, note].filter(Boolean).join('. ');

  return { priceLabel, promos, note, summary };
}
