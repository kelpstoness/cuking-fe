import { useState } from 'react';
import { PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input, RupiahInput, Select } from '@/components/ui/Field';
import { rupiah } from '@/lib/format';
import type { Menu } from '@/types/domain';

export interface PromoItemDraft {
  id: string;
  menu_id: string;
  variant_label: string;
  quantity: string;
}

export interface ChoiceOptionDraft {
  id: string;
  menu_id: string;
  variant_label: string;
}

export interface ChoiceGroupDraft {
  id: string;
  label: string;
  pick_count: string;
  options: ChoiceOptionDraft[];
}

export interface PromoDraft {
  id: string;
  title: string;
  htm_quantity: string;
  price: number | null;
  note: string;
  items: PromoItemDraft[];
  choice_groups: ChoiceGroupDraft[];
}

export interface PromoFieldError {
  title?: string;
  htm_quantity?: string;
  price?: string;
  note?: string;
  items?: string;
  choice_groups?: string;
}

export interface SanitizedPromo {
  title: string;
  htm_quantity: number;
  price: number | null;
  note: string | null;
  items: { menu_id: string; variant_label: string | null; quantity: number }[];
  choice_groups: {
    label: string;
    pick_count: number;
    options: { menu_id: string; variant_label: string | null }[];
  }[];
}

export const MAX_HTM_PRICE = 10_000_000;
const MAX_PROMO_ITEMS = 20;
const MAX_CHOICE_GROUPS = 10;
const MAX_CHOICE_OPTIONS = 30;

export const makeSettingsId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function resolveMenuUnitPrice(menu: Menu | undefined, variantLabel: string) {
  if (!menu) return 0;
  const target = variantLabel.trim().toLowerCase();
  if (!target) return menu.price;
  const matched = (menu.variants ?? []).find((v) => v.label.trim().toLowerCase() === target);
  return matched ? matched.price : menu.price;
}

export function computePromoTotals(
  item: PromoDraft,
  htmNormal: number | null,
  menuMap: Map<string, Menu>,
) {
  const qtyParsed = /^\d+$/.test(item.htm_quantity.trim()) ? Number(item.htm_quantity.trim()) : 0;
  const itemsTotal = item.items.reduce((sum, entry) => {
    const unit = resolveMenuUnitPrice(menuMap.get(entry.menu_id), entry.variant_label);
    const q = /^\d+$/.test(entry.quantity.trim()) ? Number(entry.quantity.trim()) : 0;
    return sum + unit * q;
  }, 0);
  const choiceTotals = item.choice_groups.reduce(
    (acc, group) => {
      const pick = /^\d+$/.test(group.pick_count.trim()) ? Number(group.pick_count.trim()) : 0;
      const prices = group.options
        .filter((opt) => opt.menu_id && menuMap.has(opt.menu_id))
        .map((opt) => resolveMenuUnitPrice(menuMap.get(opt.menu_id), opt.variant_label));
      if (pick < 1 || prices.length === 0) return acc;
      return {
        min: acc.min + Math.min(...prices) * pick,
        max: acc.max + Math.max(...prices) * pick,
      };
    },
    { min: 0, max: 0 },
  );
  const normalMin =
    htmNormal !== null && qtyParsed >= 1 && qtyParsed <= 30
      ? htmNormal * qtyParsed + itemsTotal + choiceTotals.min
      : null;
  const normalMax =
    htmNormal !== null && qtyParsed >= 1 && qtyParsed <= 30
      ? htmNormal * qtyParsed + itemsTotal + choiceTotals.max
      : null;
  const effectivePrice = item.price !== null ? item.price : normalMin;
  const savingsMin =
    normalMin !== null && effectivePrice !== null && normalMin > effectivePrice
      ? normalMin - effectivePrice
      : 0;
  const savingsMax =
    normalMax !== null && effectivePrice !== null && normalMax > effectivePrice
      ? normalMax - effectivePrice
      : 0;
  return { normalMin, normalMax, effectivePrice, savingsMin, savingsMax };
}

export function validatePromoDraft(
  item: PromoDraft,
  htmNormal: number | null,
  menuMap: Map<string, Menu>,
): { error: PromoFieldError; sanitized: SanitizedPromo | null } {
  const err: PromoFieldError = {};
  const title = item.title.trim();
  if (title.length < 2 || title.length > 100) {
    err.title = 'Nama paket minimal 2 karakter (maksimal 100).';
  }

  const qtyRaw = item.htm_quantity.trim() || '1';
  const qtyNum = /^\d+$/.test(qtyRaw) ? Number(qtyRaw) : NaN;
  if (!Number.isInteger(qtyNum) || qtyNum < 1 || qtyNum > 30) {
    err.htm_quantity = 'Isi angka bulat 1 sampai 30.';
  }

  if (item.price === null && htmNormal === null) {
    err.price = 'Wajib diisi jika HTM normal belum diset.';
  } else if (item.price !== null && (!Number.isInteger(item.price) || item.price < 0)) {
    err.price = 'Isi angka bulat 0 atau lebih.';
  } else if (item.price !== null && item.price > MAX_HTM_PRICE) {
    err.price = 'Maksimal Rp10.000.000.';
  }

  if (item.note.trim().length > 300) {
    err.note = 'Maksimal 300 karakter.';
  }

  const seen = new Set<string>();
  const validItems: SanitizedPromo['items'] = [];
  for (const entry of item.items) {
    if (!entry.menu_id) {
      err.items = 'Pilih menu untuk setiap baris yang ditambahkan.';
      break;
    }
    const selectedMenu = menuMap.get(entry.menu_id);
    const rawVariant = entry.variant_label.trim();
    let matchedVariantLabel: string | null = null;
    if (rawVariant) {
      const matched = (selectedMenu?.variants ?? []).find(
        (v) => v.label.trim().toLowerCase() === rawVariant.toLowerCase(),
      );
      if (!matched) {
        err.items = `Varian "${rawVariant}" tidak tersedia pada menu yang dipilih.`;
        break;
      }
      matchedVariantLabel = matched.label;
    }
    const compositeKey = `${entry.menu_id}:${(matchedVariantLabel ?? '').toLowerCase()}`;
    if (seen.has(compositeKey)) {
      err.items = 'Menu dan varian yang sama tidak boleh dipilih dua kali dalam satu paket.';
      break;
    }
    seen.add(compositeKey);
    const itemQtyRaw = entry.quantity.trim();
    const itemQty = /^\d+$/.test(itemQtyRaw) ? Number(itemQtyRaw) : NaN;
    if (!Number.isInteger(itemQty) || itemQty < 1 || itemQty > 50) {
      err.items = 'Jumlah tiap menu harus angka bulat 1 sampai 50.';
      break;
    }
    validItems.push({
      menu_id: entry.menu_id,
      variant_label: matchedVariantLabel,
      quantity: itemQty,
    });
  }

  const validChoiceGroups: SanitizedPromo['choice_groups'] = [];
  for (const group of item.choice_groups) {
    const groupLabel = group.label.trim();
    if (groupLabel.length < 2 || groupLabel.length > 80) {
      err.choice_groups = 'Nama setiap grup pilihan minimal 2 karakter (maksimal 80).';
      break;
    }
    const pickRaw = group.pick_count.trim() || '1';
    const pickNum = /^\d+$/.test(pickRaw) ? Number(pickRaw) : NaN;
    if (!Number.isInteger(pickNum) || pickNum < 1 || pickNum > 20) {
      err.choice_groups = `Grup "${groupLabel}": jumlah pilih harus angka bulat 1 sampai 20.`;
      break;
    }
    if (group.options.length === 0) {
      err.choice_groups = `Grup "${groupLabel}" harus punya minimal 1 opsi menu.`;
      break;
    }
    const seenOpts = new Set<string>();
    const validOptions: SanitizedPromo['choice_groups'][number]['options'] = [];
    for (const opt of group.options) {
      if (!opt.menu_id) {
        err.choice_groups = `Grup "${groupLabel}": pilih menu untuk setiap opsi.`;
        break;
      }
      const selectedMenu = menuMap.get(opt.menu_id);
      const rawVariant = opt.variant_label.trim();
      let matchedVariantLabel: string | null = null;
      if (rawVariant) {
        const matched = (selectedMenu?.variants ?? []).find(
          (v) => v.label.trim().toLowerCase() === rawVariant.toLowerCase(),
        );
        if (!matched) {
          err.choice_groups = `Grup "${groupLabel}": varian "${rawVariant}" tidak tersedia pada menu yang dipilih.`;
          break;
        }
        matchedVariantLabel = matched.label;
      }
      const compositeKey = `${opt.menu_id}:${(matchedVariantLabel ?? '').toLowerCase()}`;
      if (seenOpts.has(compositeKey)) {
        err.choice_groups = `Grup "${groupLabel}": menu dan varian yang sama tidak boleh duplikat.`;
        break;
      }
      seenOpts.add(compositeKey);
      validOptions.push({ menu_id: opt.menu_id, variant_label: matchedVariantLabel });
    }
    if (err.choice_groups) break;
    validChoiceGroups.push({
      label: groupLabel,
      pick_count: pickNum,
      options: validOptions,
    });
  }

  const hasError = Boolean(
    err.title || err.htm_quantity || err.price || err.note || err.items || err.choice_groups,
  );
  return {
    error: err,
    sanitized: hasError
      ? null
      : {
          title,
          htm_quantity: qtyNum,
          price: item.price,
          note: item.note.trim() || null,
          items: validItems,
          choice_groups: validChoiceGroups,
        },
  };
}

export function HtmPromoDialog({
  initial,
  htmNormal,
  menuList,
  onClose,
  onSave,
}: {
  initial: PromoDraft | null;
  htmNormal: number | null;
  menuList: Menu[];
  onClose: () => void;
  onSave: (promo: PromoDraft) => void;
}) {
  const menuMap = new Map(menuList.map((m) => [m.id, m]));
  const [item, setItem] = useState<PromoDraft>(() =>
    initial
      ? structuredClone(initial)
      : {
          id: makeSettingsId('htm-promo'),
          title: '',
          htm_quantity: '1',
          price: null,
          note: '',
          items: [],
          choice_groups: [],
        },
  );
  const [err, setErr] = useState<PromoFieldError>({});

  const update = (patch: Partial<PromoDraft>) => {
    setItem((prev) => ({ ...prev, ...patch }));
    setErr({});
  };

  const { normalMin, normalMax, savingsMin, savingsMax } = computePromoTotals(
    item,
    htmNormal,
    menuMap,
  );
  const usedKeys = new Set(
    item.items
      .filter((entry) => entry.menu_id)
      .map((entry) => `${entry.menu_id}:${entry.variant_label.trim().toLowerCase()}`),
  );

  return (
    <Dialog
      open
      size="md"
      onClose={onClose}
      title={initial ? `Ubah ${initial.title || 'paket HTM'}` : 'Tambah paket HTM'}
      description="Perubahan baru tersimpan ke server setelah menekan Simpan pengaturan."
    >
      <form
        className="grid gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const { error } = validatePromoDraft(item, htmNormal, menuMap);
          if (Object.keys(error).length > 0) {
            setErr(error);
            return;
          }
          onSave(item);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nama paket"
            required
            maxLength={100}
            error={err.title}
            value={item.title}
            onChange={(event) => update({ title: event.target.value })}
          />
          <Input
            label="Jumlah HTM"
            type="number"
            min={1}
            max={30}
            inputMode="numeric"
            hint="Jumlah tiket masuk dalam paket."
            error={err.htm_quantity}
            value={item.htm_quantity}
            onChange={(event) => update({ htm_quantity: event.target.value })}
          />
          <RupiahInput
            label="Harga paket (Rp)"
            required={htmNormal === null}
            hint={
              htmNormal !== null
                ? 'Kosongkan untuk memakai total harga normal otomatis.'
                : 'Wajib diisi jika HTM normal kosong.'
            }
            error={err.price}
            value={item.price}
            onChange={(price) => update({ price })}
          />
          <Input
            label="Catatan paket"
            maxLength={300}
            hint="Opsional, misalnya berlaku weekday."
            error={err.note}
            value={item.note}
            onChange={(event) => update({ note: event.target.value })}
          />
        </div>

        <div className="grid gap-3 border-t border-line pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-ink">Menu dalam paket</p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={item.items.length >= MAX_PROMO_ITEMS || menuList.length === 0}
              onClick={() =>
                update({
                  items: [
                    ...item.items,
                    { id: makeSettingsId('htm-item'), menu_id: '', variant_label: '', quantity: '1' },
                  ],
                })
              }
            >
              <PlusIcon size={16} aria-hidden />
              Tambah menu
            </Button>
          </div>
          {menuList.length === 0 ? (
            <p className="text-sm text-mute">Belum ada menu yang bisa ditautkan ke paket.</p>
          ) : item.items.length > 0 ? (
            <ul className="grid gap-3">
              {item.items.map((entry) => {
                const selectedMenu = menuMap.get(entry.menu_id);
                const menuVariants = selectedMenu?.variants ?? [];
                const hasVariants = menuVariants.length > 0;
                return (
                  <li
                    key={entry.id}
                    className={
                      hasVariants
                        ? 'grid grid-cols-[minmax(0,1fr)_5.5rem_auto] items-end gap-2.5 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_5.5rem_auto]'
                        : 'grid grid-cols-[minmax(0,1fr)_5.5rem_auto] items-end gap-2.5'
                    }
                  >
                    <div className={hasVariants ? 'col-span-3 sm:col-span-1' : ''}>
                      <Select
                        label="Menu"
                        value={entry.menu_id}
                        onChange={(event) =>
                          update({
                            items: item.items.map((row) =>
                              row.id === entry.id
                                ? { ...row, menu_id: event.target.value, variant_label: '' }
                                : row,
                            ),
                          })
                        }
                      >
                        <option value="">Pilih menu</option>
                        {menuList.map((menu) => {
                          const hasMenuVariants = (menu.variants?.length ?? 0) > 0;
                          return (
                            <option
                              key={menu.id}
                              value={menu.id}
                              disabled={
                                !hasMenuVariants &&
                                usedKeys.has(`${menu.id}:`) &&
                                menu.id !== entry.menu_id
                              }
                            >
                              {menu.name} ({rupiah(menu.price)})
                            </option>
                          );
                        })}
                      </Select>
                    </div>
                    {hasVariants ? (
                      <Select
                        label="Varian"
                        value={entry.variant_label}
                        onChange={(event) =>
                          update({
                            items: item.items.map((row) =>
                              row.id === entry.id
                                ? { ...row, variant_label: event.target.value }
                                : row,
                            ),
                          })
                        }
                      >
                        <option value="">Harga dasar ({rupiah(selectedMenu!.price)})</option>
                        {menuVariants.map((variant) => {
                          const key = `${selectedMenu!.id}:${variant.label.toLowerCase()}`;
                          return (
                            <option
                              key={variant.label}
                              value={variant.label}
                              disabled={
                                usedKeys.has(key) &&
                                entry.variant_label.trim().toLowerCase() !==
                                  variant.label.toLowerCase()
                              }
                            >
                              {variant.label} ({rupiah(variant.price)})
                            </option>
                          );
                        })}
                      </Select>
                    ) : null}
                    <Input
                      label="Jumlah"
                      type="number"
                      min={1}
                      max={50}
                      inputMode="numeric"
                      value={entry.quantity}
                      onChange={(event) =>
                        update({
                          items: item.items.map((row) =>
                            row.id === entry.id ? { ...row, quantity: event.target.value } : row,
                          ),
                        })
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label="Hapus menu dari paket"
                      className="size-11 px-0 text-brick hover:text-brick-dark sm:size-11"
                      onClick={() =>
                        update({
                          items: item.items.filter((row) => row.id !== entry.id),
                        })
                      }
                    >
                      <TrashIcon size={18} aria-hidden />
                    </Button>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {err.items ? (
            <p role="alert" className="text-[13px] text-brick">
              {err.items}
            </p>
          ) : null}
        </div>

        <div className="grid gap-3 border-t border-line pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-ink">Pilihan menu (opsional)</p>
              <p className="text-xs text-mute">
                Untuk paket seperti &ldquo;Pilih 1 Minuman&rdquo; dari beberapa opsi.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={
                item.choice_groups.length >= MAX_CHOICE_GROUPS || menuList.length === 0
              }
              onClick={() =>
                update({
                  choice_groups: [
                    ...item.choice_groups,
                    {
                      id: makeSettingsId('htm-group'),
                      label: '',
                      pick_count: '1',
                      options: [
                        { id: makeSettingsId('htm-opt'), menu_id: '', variant_label: '' },
                      ],
                    },
                  ],
                })
              }
            >
              <PlusIcon size={16} aria-hidden />
              Tambah grup pilihan
            </Button>
          </div>

          {item.choice_groups.length > 0 ? (
            <ul className="grid gap-3">
              {item.choice_groups.map((group) => {
                const usedOptKeys = new Set(
                  group.options
                    .filter((opt) => opt.menu_id)
                    .map((opt) => `${opt.menu_id}:${opt.variant_label.trim().toLowerCase()}`),
                );
                const updateGroup = (patch: Partial<ChoiceGroupDraft>) =>
                  update({
                    choice_groups: item.choice_groups.map((g) =>
                      g.id === group.id ? { ...g, ...patch } : g,
                    ),
                  });

                return (
                  <li
                    key={group.id}
                    className="grid gap-3 rounded-control border border-line bg-bone/50 p-3.5"
                  >
                    <div className="grid grid-cols-[minmax(0,1fr)_5.5rem_auto] items-end gap-2.5">
                      <Input
                        label="Nama pilihan"
                        required
                        maxLength={80}
                        placeholder="Minuman, Waffle"
                        value={group.label}
                        onChange={(event) => updateGroup({ label: event.target.value })}
                      />
                      <Input
                        label="Pilih"
                        type="number"
                        min={1}
                        max={20}
                        inputMode="numeric"
                        value={group.pick_count}
                        onChange={(event) => updateGroup({ pick_count: event.target.value })}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label="Hapus grup pilihan"
                        className="size-11 px-0 text-brick hover:text-brick-dark sm:size-11"
                        onClick={() =>
                          update({
                            choice_groups: item.choice_groups.filter((g) => g.id !== group.id),
                          })
                        }
                      >
                        <TrashIcon size={18} aria-hidden />
                      </Button>
                    </div>

                    <div className="grid gap-2.5 border-t border-line pt-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-mute">Opsi menu</p>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          disabled={group.options.length >= MAX_CHOICE_OPTIONS}
                          onClick={() =>
                            updateGroup({
                              options: [
                                ...group.options,
                                { id: makeSettingsId('htm-opt'), menu_id: '', variant_label: '' },
                              ],
                            })
                          }
                        >
                          <PlusIcon size={14} aria-hidden />
                          Tambah opsi
                        </Button>
                      </div>
                      <ul className="grid gap-2.5">
                        {group.options.map((opt) => {
                          const selectedMenu = menuMap.get(opt.menu_id);
                          const menuVariants = selectedMenu?.variants ?? [];
                          const hasVariants = menuVariants.length > 0;
                          return (
                            <li
                              key={opt.id}
                              className={
                                hasVariants
                                  ? 'grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2.5 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto]'
                                  : 'grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2.5'
                              }
                            >
                              <div className={hasVariants ? 'col-span-2 sm:col-span-1' : ''}>
                                <Select
                                  label="Menu"
                                  value={opt.menu_id}
                                  onChange={(event) =>
                                    updateGroup({
                                      options: group.options.map((row) =>
                                        row.id === opt.id
                                          ? {
                                              ...row,
                                              menu_id: event.target.value,
                                              variant_label: '',
                                            }
                                          : row,
                                      ),
                                    })
                                  }
                                >
                                  <option value="">Pilih menu</option>
                                  {menuList.map((menu) => {
                                    const hasMenuVariants = (menu.variants?.length ?? 0) > 0;
                                    return (
                                      <option
                                        key={menu.id}
                                        value={menu.id}
                                        disabled={
                                          !hasMenuVariants &&
                                          usedOptKeys.has(`${menu.id}:`) &&
                                          menu.id !== opt.menu_id
                                        }
                                      >
                                        {menu.name} ({rupiah(menu.price)})
                                      </option>
                                    );
                                  })}
                                </Select>
                              </div>
                              {hasVariants ? (
                                <Select
                                  label="Varian"
                                  value={opt.variant_label}
                                  onChange={(event) =>
                                    updateGroup({
                                      options: group.options.map((row) =>
                                        row.id === opt.id
                                          ? { ...row, variant_label: event.target.value }
                                          : row,
                                      ),
                                    })
                                  }
                                >
                                  <option value="">
                                    Harga dasar ({rupiah(selectedMenu!.price)})
                                  </option>
                                  {menuVariants.map((variant) => {
                                    const key = `${selectedMenu!.id}:${variant.label.toLowerCase()}`;
                                    return (
                                      <option
                                        key={variant.label}
                                        value={variant.label}
                                        disabled={
                                          usedOptKeys.has(key) &&
                                          opt.variant_label.trim().toLowerCase() !==
                                            variant.label.toLowerCase()
                                        }
                                      >
                                        {variant.label} ({rupiah(variant.price)})
                                      </option>
                                    );
                                  })}
                                </Select>
                              ) : null}
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                aria-label="Hapus opsi"
                                disabled={group.options.length <= 1}
                                className="size-11 px-0 text-brick hover:text-brick-dark disabled:opacity-40 sm:size-11"
                                onClick={() =>
                                  updateGroup({
                                    options: group.options.filter((row) => row.id !== opt.id),
                                  })
                                }
                              >
                                <TrashIcon size={18} aria-hidden />
                              </Button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {err.choice_groups ? (
            <p role="alert" className="text-[13px] text-brick">
              {err.choice_groups}
            </p>
          ) : null}

          {normalMin !== null && normalMax !== null ? (
            <p className="text-sm text-body tabular-nums">
              Total normal:{' '}
              <span className="font-semibold text-ink">
                {normalMin === normalMax
                  ? rupiah(normalMin)
                  : `${rupiah(normalMin)} - ${rupiah(normalMax)}`}
              </span>
              {savingsMax > 0 ? (
                <span className="font-semibold text-green">
                  {' '}
                  ·{' '}
                  {savingsMin === savingsMax
                    ? `Hemat ${rupiah(savingsMax)}`
                    : savingsMin > 0
                      ? `Hemat ${rupiah(savingsMin)} - ${rupiah(savingsMax)}`
                      : `Hemat hingga ${rupiah(savingsMax)}`}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-line pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit">Terapkan paket</Button>
        </div>
      </form>
    </Dialog>
  );
}
