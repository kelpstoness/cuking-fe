import { rupiah } from '@/lib/format';
import type { SiteSettings } from '@/types/domain';

export interface CatAreaHtmPromoChoiceGroupDisplay {
  label: string;
  pickCount: number;
  options: string[];
}

export interface CatAreaHtmPromoDisplay {
  title: string;
  htmQuantity: number;
  priceLabel: string | null;
  normalPriceLabel: string | null;
  savingsLabel: string | null;
  fixedIncludes: string[];
  choiceGroups: CatAreaHtmPromoChoiceGroupDisplay[];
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
    const normalMin =
      typeof item.normal_price_min === 'number' && Number.isFinite(item.normal_price_min)
        ? Math.trunc(item.normal_price_min)
        : typeof item.normal_price === 'number' && Number.isFinite(item.normal_price)
          ? Math.trunc(item.normal_price)
          : null;
    const normalMax =
      typeof item.normal_price_max === 'number' && Number.isFinite(item.normal_price_max)
        ? Math.trunc(item.normal_price_max)
        : normalMin;
    if (explicitPrice !== null && explicitPrice < 0) continue;

    const effectivePrice = explicitPrice ?? normalMin;
    const priceLabel = effectivePrice !== null ? formatFee(Math.trunc(effectivePrice)) : null;

    const savingsMin =
      typeof item.savings_min === 'number' && Number.isFinite(item.savings_min)
        ? Math.max(0, Math.trunc(item.savings_min))
        : typeof item.savings === 'number' && Number.isFinite(item.savings)
          ? Math.max(0, Math.trunc(item.savings))
          : normalMin !== null && effectivePrice !== null && normalMin > effectivePrice
            ? Math.trunc(normalMin - effectivePrice)
            : 0;
    const savingsMax =
      typeof item.savings_max === 'number' && Number.isFinite(item.savings_max)
        ? Math.max(0, Math.trunc(item.savings_max))
        : normalMax !== null && effectivePrice !== null && normalMax > effectivePrice
          ? Math.trunc(normalMax - effectivePrice)
          : savingsMin;

    const normalPriceLabel =
      savingsMax > 0 && normalMax !== null
        ? normalMin !== null && normalMin !== normalMax
          ? `${formatFee(normalMin)} - ${formatFee(normalMax)}`
          : formatFee(normalMax)
        : null;
    const savingsLabel =
      savingsMax > 0
        ? savingsMin === savingsMax
          ? `Hemat ${rupiah(savingsMax)}`
          : savingsMin > 0
            ? `Hemat ${rupiah(savingsMin)} - ${rupiah(savingsMax)}`
            : `Hemat hingga ${rupiah(savingsMax)}`
        : null;

    const namedItems = (item.items ?? []).filter((entry) => entry.name?.trim());
    const choiceGroups: CatAreaHtmPromoChoiceGroupDisplay[] = (item.choice_groups ?? [])
      .map((group) => {
        const options = (group.options ?? [])
          .filter((opt) => opt.name?.trim())
          .map((opt) =>
            opt.variant_label ? `${opt.name} (${opt.variant_label})` : String(opt.name),
          );
        return {
          label: group.label.trim(),
          pickCount: Number.isInteger(group.pick_count) && group.pick_count >= 1 ? group.pick_count : 1,
          options,
        };
      })
      .filter((group) => group.label && group.options.length > 0);

    const hasDetails = htmQuantity > 1 || namedItems.length > 0 || choiceGroups.length > 0;
    const fixedIncludes = hasDetails
      ? [
          `${htmQuantity}x HTM`,
          ...namedItems.map((entry) =>
            entry.variant_label
              ? `${entry.quantity}x ${entry.name} (${entry.variant_label})`
              : `${entry.quantity}x ${entry.name}`,
          ),
        ]
      : [];
    const choiceTexts = choiceGroups.map(
      (group) => `Pilih ${group.pickCount} ${group.label} (${group.options.join(', ')})`,
    );
    const includes = [...fixedIncludes, ...choiceTexts];

    promos.push({
      title,
      htmQuantity,
      priceLabel,
      normalPriceLabel,
      savingsLabel,
      fixedIncludes,
      choiceGroups,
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
