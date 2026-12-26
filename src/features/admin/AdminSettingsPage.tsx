import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { useMenus } from '@/features/menu/useMenus';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { PageHeader, Panel } from '@/features/admin/AdminUI';
import { ImageField } from '@/components/ui/ImageField';
import { useToast } from '@/components/ui/Toast';
import { WhatsAppSetupCard } from '@/features/admin/WhatsAppSetupCard';
import { Button } from '@/components/ui/Button';
import { Input, RupiahInput, Select, Textarea } from '@/components/ui/Field';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { rupiah } from '@/lib/format';
import type { Menu, SiteSettings } from '@/types/domain';

interface PromoItemDraft {
  id: string;
  menu_id: string;
  variant_label: string;
  quantity: string;
}

function resolveMenuUnitPrice(menu: Menu | undefined, variantLabel: string) {
  if (!menu) return 0;
  const target = variantLabel.trim().toLowerCase();
  if (!target) return menu.price;
  const matched = (menu.variants ?? []).find((v) => v.label.trim().toLowerCase() === target);
  return matched ? matched.price : menu.price;
}

interface PromoDraft {
  id: string;
  title: string;
  htm_quantity: string;
  price: number | null;
  note: string;
  items: PromoItemDraft[];
}

interface PromoFieldError {
  title?: string;
  htm_quantity?: string;
  price?: string;
  note?: string;
  items?: string;
}

interface RuleDraft {
  id: string;
  title: string;
  description: string;
}

interface RuleFieldError {
  title?: string;
  description?: string;
}

const MAX_HTM_PRICE = 10_000_000;
const MAX_HTM_PROMOS = 20;
const MAX_PROMO_ITEMS = 20;
const MAX_CAT_RULES = 30;
const makeId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function AdminSettingsPage() {
  const settings = useSiteSettings();
  const menus = useMenus();
  const menuList = menus.data ?? [];
  const menuMap = new Map(menuList.map((m) => [m.id, m]));
  const queryClient = useQueryClient();
  const toast = useToast();
  const [draft, setDraft] = useState<Partial<SiteSettings>>({});
  const [htmNormal, setHtmNormal] = useState<number | null>(null);
  const [maxGuests, setMaxGuests] = useState('');
  const [htmPromos, setHtmPromos] = useState<PromoDraft[]>([]);
  const [catRules, setCatRules] = useState<RuleDraft[]>([]);
  const [htmError, setHtmError] = useState<string | undefined>();
  const [maxGuestsError, setMaxGuestsError] = useState<string | undefined>();
  const [promoErrors, setPromoErrors] = useState<Record<string, PromoFieldError>>({});
  const [ruleErrors, setRuleErrors] = useState<Record<string, RuleFieldError>>({});
  const [saving, setSaving] = useState(false);
  const [hero, setHero] = useState<File | null>(null);
  const [logo, setLogo] = useState<File | null>(null);

  useEffect(() => {
    if (settings.data) {
      setDraft(settings.data);
      setHtmNormal(settings.data.cat_area_htm ?? null);
      setMaxGuests(
        settings.data.cat_area_max_guests != null ? String(settings.data.cat_area_max_guests) : '',
      );
      setHtmPromos(
        (settings.data.cat_area_htm_promos ?? []).map((item, index) => ({
          id: `htm-promo-${index}-${item.title}`,
          title: item.title,
          htm_quantity: String(item.htm_quantity || 1),
          price: item.price !== null && item.price !== undefined ? item.price : null,
          note: item.note ?? '',
          items: (item.items ?? []).map((entry, itemIndex) => ({
            id: `htm-item-${index}-${itemIndex}-${entry.menu_id}`,
            menu_id: entry.menu_id,
            variant_label: entry.variant_label ?? '',
            quantity: String(entry.quantity || 1),
          })),
        })),
      );
      setCatRules(
        (settings.data.cat_area_rules ?? []).map((rule, index) => ({
          id: `cat-rule-${index}-${rule.title}`,
          title: rule.title,
          description: rule.description ?? '',
        })),
      );
    }
  }, [settings.data]);

  const set = (key: keyof SiteSettings, value: string) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const clearPromoError = (id: string) => {
    setPromoErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const clearRuleError = (id: string) => {
    setRuleErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const updateRule = (id: string, patch: Partial<RuleDraft>) => {
    setCatRules((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
    clearRuleError(id);
  };

  const updatePromo = (id: string, patch: Partial<PromoDraft>) => {
    setHtmPromos((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    clearPromoError(id);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalError =
      htmNormal !== null && htmNormal > MAX_HTM_PRICE ? 'Maksimal Rp10.000.000.' : undefined;

    const trimmedMax = maxGuests.trim();
    let parsedMaxGuests: number | null = null;
    let nextMaxError: string | undefined;
    if (trimmedMax) {
      if (!/^\d+$/.test(trimmedMax)) {
        nextMaxError = 'Isi angka bulat 1 sampai 30.';
      } else {
        const value = Number(trimmedMax);
        if (value < 1 || value > 30) {
          nextMaxError = 'Isi antara 1 sampai 30 orang.';
        } else {
          parsedMaxGuests = value;
        }
      }
    }

    const nextPromoErrors: Record<string, PromoFieldError> = {};
    const sanitizedPromos = [];
    for (const item of htmPromos) {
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
      const validItems: { menu_id: string; variant_label: string | null; quantity: number }[] = [];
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

      if (err.title || err.htm_quantity || err.price || err.note || err.items) {
        nextPromoErrors[item.id] = err;
      } else {
        sanitizedPromos.push({
          title,
          htm_quantity: qtyNum,
          price: item.price,
          note: item.note.trim() || null,
          items: validItems,
        });
      }
    }

    const nextRuleErrors: Record<string, RuleFieldError> = {};
    const sanitizedRules: { title: string; description: string | null }[] = [];
    for (const rule of catRules) {
      const err: RuleFieldError = {};
      const title = rule.title.trim();
      if (title.length < 2 || title.length > 120) {
        err.title = 'Judul aturan minimal 2 karakter (maksimal 120).';
      }
      const description = rule.description.trim();
      if (description.length > 500) {
        err.description = 'Penjelasan maksimal 500 karakter.';
      }
      if (err.title || err.description) {
        nextRuleErrors[rule.id] = err;
      } else {
        sanitizedRules.push({ title, description: description || null });
      }
    }

    setHtmError(normalError);
    setMaxGuestsError(nextMaxError);
    setPromoErrors(nextPromoErrors);
    setRuleErrors(nextRuleErrors);
    if (
      normalError ||
      nextMaxError ||
      Object.keys(nextPromoErrors).length > 0 ||
      Object.keys(nextRuleErrors).length > 0
    ) {
      return;
    }

    setSaving(true);
    try {
      await api.site.update({
        ...draft,
        cat_area_htm: htmNormal,
        cat_area_htm_promos: sanitizedPromos,
        cat_area_htm_note: (draft.cat_area_htm_note ?? '').trim() || null,
        cat_area_max_guests: parsedMaxGuests,
        cat_area_rules: sanitizedRules,
      });
      if (hero) {
        await api.site.uploadHero(hero);
        setHero(null);
      }
      if (logo) {
        await api.site.uploadLogo(logo);
        setLogo(null);
      }
      toast.show('Pengaturan situs tersimpan.');
      void queryClient.invalidateQueries({ queryKey: ['site-settings'] });
    } catch {
      toast.show('Gagal menyimpan pengaturan.', 'gagal');
    } finally {
      setSaving(false);
    }
  };

  if (settings.isPending) return <LoadingState label="Memuat pengaturan" rows={4} />;
  // Tanpa data awal, menyimpan form kosong akan menimpa pengaturan di server.
  if (settings.isError) {
    return (
      <ErrorState
        description="Pengaturan situs gagal dimuat, jadi belum bisa diubah."
        onRetry={() => void settings.refetch()}
        error={settings.error}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title="Pengaturan situs"
        description="Dipakai di header, footer, halaman tentang, dan tombol WhatsApp."
      />

      {/* Dikelompokkan per kegunaan. Sebelumnya satu grid dua kolom, sehingga kotak gambar
          yang tinggi meninggalkan ruang kosong besar di sebelahnya. */}
      <form onSubmit={(event) => void save(event)} className="grid gap-5">
        <Panel title="Kontak dan lokasi">
          <div className="grid gap-5 lg:grid-cols-2">
            <Input
              label="Nama kafe"
              value={draft.cafe_name ?? ''}
              onChange={(event) => set('cafe_name', event.target.value)}
            />
            <Input
              label="Nomor WhatsApp"
              hint="Format internasional tanpa tanda plus, contoh 628990819994."
              value={draft.whatsapp_number ?? ''}
              onChange={(event) => set('whatsapp_number', event.target.value)}
            />
            <Input
              label="Nomor WhatsApp adopsi"
              hint="Tujuan pesan konfirmasi setelah pemohon mengirim pengajuan adopsi. Kosongkan untuk memakai nomor kafe."
              value={draft.adoption_whatsapp_number ?? ''}
              onChange={(event) => set('adoption_whatsapp_number', event.target.value)}
            />
            <Input
              label="Alamat"
              value={draft.address ?? ''}
              onChange={(event) => set('address', event.target.value)}
            />
            <Input
              label="Jam buka"
              hint="Ikuti pola: Selasa sampai Minggu, 12.00 sampai 21.00, Senin tutup. Formulir reservasi membaca jam dan hari libur dari sini."
              value={draft.opening_hours ?? ''}
              onChange={(event) => set('opening_hours', event.target.value)}
            />
            <Input
              label="Instagram"
              value={draft.instagram_handle ?? ''}
              onChange={(event) => set('instagram_handle', event.target.value)}
            />
            <Input
              label="Email kontak"
              type="email"
              value={draft.email_contact ?? ''}
              onChange={(event) => set('email_contact', event.target.value)}
            />
            <Input
              label="Tautan Google Maps"
              type="url"
              className="lg:col-span-2"
              hint="Salin dari tombol Bagikan di Google Maps. Kalau kosong, tombol arah memakai pencarian alamat."
              value={draft.google_maps_url ?? ''}
              onChange={(event) => set('google_maps_url', event.target.value)}
            />
          </div>
        </Panel>

        <Panel title="HTM Catroom Area">
          <div className="grid gap-5 lg:grid-cols-2">
            <RupiahInput
              label="HTM normal (Rp)"
              hint="Kosongkan kalau tidak ingin menampilkan HTM."
              error={htmError}
              value={htmNormal}
              onChange={(next) => {
                setHtmNormal(next);
                setHtmError(undefined);
              }}
            />
            <Input
              label="Maksimal tamu Catroom Area"
              type="number"
              min={1}
              max={30}
              inputMode="numeric"
              hint="Kosongkan untuk memakai batas bawaan 30 orang."
              error={maxGuestsError}
              value={maxGuests}
              onChange={(event) => {
                setMaxGuests(event.target.value);
                setMaxGuestsError(undefined);
              }}
            />
            <Textarea
              className="lg:col-span-2"
              label="Catatan HTM"
              rows={2}
              maxLength={1000}
              hint="Misalnya durasi kunjungan atau aturan masuk. Kosongkan jika tidak perlu."
              value={draft.cat_area_htm_note ?? ''}
              onChange={(event) => set('cat_area_htm_note', event.target.value)}
            />
          </div>

          <div className="mt-6 border-t border-line pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-sans text-sm font-semibold text-ink">Paket promo HTM</h3>
                <p className="mt-0.5 text-[13px] text-mute">
                  Maksimal {MAX_HTM_PROMOS} paket. Contoh: Paket Berdua atau Paket HTM + Minum.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                disabled={htmPromos.length >= MAX_HTM_PROMOS}
                onClick={() =>
                  setHtmPromos((prev) => [
                    ...prev,
                    {
                      id: makeId('htm-promo'),
                      title: '',
                      htm_quantity: '1',
                      price: null,
                      note: '',
                      items: [],
                    },
                  ])
                }
              >
                <PlusIcon size={16} aria-hidden />
                Tambah paket
              </Button>
            </div>

            {htmPromos.length === 0 ? (
              <p className="mt-4 text-sm text-mute">Belum ada paket promo HTM.</p>
            ) : (
              <ul className="mt-4 grid gap-4">
                {htmPromos.map((item) => {
                  const err = promoErrors[item.id];
                  const qtyParsed = /^\d+$/.test(item.htm_quantity.trim())
                    ? Number(item.htm_quantity.trim())
                    : 0;
                  const itemsTotal = item.items.reduce((sum, entry) => {
                    const unit = resolveMenuUnitPrice(
                      menuMap.get(entry.menu_id),
                      entry.variant_label,
                    );
                    const q = /^\d+$/.test(entry.quantity.trim())
                      ? Number(entry.quantity.trim())
                      : 0;
                    return sum + unit * q;
                  }, 0);
                  const normalTotal =
                    htmNormal !== null && qtyParsed >= 1 && qtyParsed <= 30
                      ? htmNormal * qtyParsed + itemsTotal
                      : null;
                  const savings =
                    normalTotal !== null && item.price !== null && normalTotal > item.price
                      ? normalTotal - item.price
                      : 0;
                  const usedKeys = new Set(
                    item.items
                      .filter((entry) => entry.menu_id)
                      .map(
                        (entry) => `${entry.menu_id}:${entry.variant_label.trim().toLowerCase()}`,
                      ),
                  );

                  return (
                    <li
                      key={item.id}
                      className="grid gap-4 rounded-control border border-line bg-bone/50 p-4 sm:grid-cols-2"
                    >
                      <Input
                        label="Nama paket"
                        required
                        maxLength={100}
                        error={err?.title}
                        value={item.title}
                        onChange={(event) => updatePromo(item.id, { title: event.target.value })}
                      />
                      <Input
                        label="Jumlah HTM"
                        type="number"
                        min={1}
                        max={30}
                        inputMode="numeric"
                        hint="Jumlah tiket masuk dalam paket."
                        error={err?.htm_quantity}
                        value={item.htm_quantity}
                        onChange={(event) =>
                          updatePromo(item.id, { htm_quantity: event.target.value })
                        }
                      />
                      <RupiahInput
                        label="Harga paket (Rp)"
                        required={htmNormal === null}
                        hint={
                          htmNormal !== null
                            ? 'Kosongkan untuk memakai total harga normal otomatis.'
                            : 'Wajib diisi jika HTM normal kosong.'
                        }
                        error={err?.price}
                        value={item.price}
                        onChange={(price) => updatePromo(item.id, { price })}
                      />
                      <Input
                        label="Catatan paket"
                        maxLength={300}
                        hint="Opsional, misalnya berlaku weekday."
                        error={err?.note}
                        value={item.note}
                        onChange={(event) => updatePromo(item.id, { note: event.target.value })}
                      />

                      <div className="grid gap-3 border-t border-line pt-3 sm:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-ink">Menu dalam paket</p>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={item.items.length >= MAX_PROMO_ITEMS || menuList.length === 0}
                            onClick={() =>
                              updatePromo(item.id, {
                                items: [
                                  ...item.items,
                                  {
                                    id: makeId('htm-item'),
                                    menu_id: '',
                                    variant_label: '',
                                    quantity: '1',
                                  },
                                ],
                              })
                            }
                          >
                            <PlusIcon size={16} aria-hidden />
                            Tambah menu
                          </Button>
                        </div>
                        {menuList.length === 0 ? (
                          <p className="text-sm text-mute">
                            Belum ada menu yang bisa ditautkan ke paket.
                          </p>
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
                                        updatePromo(item.id, {
                                          items: item.items.map((row) =>
                                            row.id === entry.id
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
                                        updatePromo(item.id, {
                                          items: item.items.map((row) =>
                                            row.id === entry.id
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
                                      updatePromo(item.id, {
                                        items: item.items.map((row) =>
                                          row.id === entry.id
                                            ? { ...row, quantity: event.target.value }
                                            : row,
                                        ),
                                      })
                                    }
                                  />
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    aria-label="Hapus menu dari paket"
                                    className="size-11 px-0 text-brick hover:text-brick-dark sm:size-11"
                                    onClick={() =>
                                      updatePromo(item.id, {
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
                        {err?.items ? (
                          <p role="alert" className="text-[13px] text-brick">
                            {err.items}
                          </p>
                        ) : null}
                        {normalTotal !== null ? (
                          <p className="text-sm text-body tabular-nums">
                            Total normal:{' '}
                            <span className="font-semibold text-ink">{rupiah(normalTotal)}</span>
                            {savings > 0 ? (
                              <span className="font-semibold text-green">
                                {' '}
                                · Hemat {rupiah(savings)}
                              </span>
                            ) : null}
                          </p>
                        ) : null}
                      </div>

                      <div className="sm:col-span-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-brick hover:text-brick-dark"
                          onClick={() => {
                            setHtmPromos((prev) => prev.filter((row) => row.id !== item.id));
                            clearPromoError(item.id);
                          }}
                        >
                          <TrashIcon size={16} aria-hidden />
                          Hapus paket
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Panel>

        <Panel title="Aturan Catroom Area">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-body tabular-nums">
              {catRules.length} aturan (maksimal {MAX_CAT_RULES}). Tampil di halaman Tentang dan
              ringkasan reservasi Catroom Area.
            </p>
            <Button
              variant="secondary"
              size="sm"
              disabled={catRules.length >= MAX_CAT_RULES}
              onClick={() =>
                setCatRules((prev) => [
                  ...prev,
                  { id: makeId('cat-rule'), title: '', description: '' },
                ])
              }
            >
              <PlusIcon size={16} aria-hidden />
              Tambah aturan
            </Button>
          </div>

          {catRules.length === 0 ? (
            <p className="mt-4 text-sm text-mute">Belum ada aturan Catroom Area.</p>
          ) : (
            <ul className="mt-4 grid gap-4">
              {catRules.map((rule, index) => {
                const err = ruleErrors[rule.id];
                return (
                  <li
                    key={rule.id}
                    className="grid gap-3 rounded-control border border-line bg-bone/50 p-4"
                  >
                    <p className="text-xs font-semibold text-mute tabular-nums">
                      Aturan #{index + 1}
                    </p>
                    <Input
                      label="Judul aturan"
                      required
                      maxLength={120}
                      error={err?.title}
                      value={rule.title}
                      onChange={(event) => updateRule(rule.id, { title: event.target.value })}
                    />
                    <Textarea
                      label="Penjelasan (opsional)"
                      rows={2}
                      maxLength={500}
                      error={err?.description}
                      value={rule.description}
                      onChange={(event) => updateRule(rule.id, { description: event.target.value })}
                    />
                    <div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-brick hover:text-brick-dark"
                        onClick={() => {
                          setCatRules((prev) => prev.filter((row) => row.id !== rule.id));
                          clearRuleError(rule.id);
                        }}
                      >
                        <TrashIcon size={16} aria-hidden />
                        Hapus aturan
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title="Gambar">
          <div className="grid gap-5 md:grid-cols-2">
            <ImageField
              label="Gambar hero"
              hint="Tampil di bagian kunjungan beranda pada mode live. JPG, PNG, atau WebP, maksimal 5 MB."
              maxMb={5}
              url={draft.hero_image_url ?? ''}
              onUrlChange={(url) => set('hero_image_url', url)}
              file={hero}
              onFileChange={setHero}
            />
            <ImageField
              label="Logo di email"
              hint="Tampil di email kode verifikasi dan notifikasi. PNG atau JPG, maksimal 2 MB."
              maxMb={2}
              url={draft.logo_url ?? ''}
              onUrlChange={(url) => set('logo_url', url)}
              file={logo}
              onFileChange={setLogo}
            />
          </div>
        </Panel>

        <Panel title="Teks situs dan mesin pencari">
          <div className="grid gap-5">
            <Textarea
              label="Tagline"
              rows={2}
              value={draft.tagline ?? ''}
              onChange={(event) => set('tagline', event.target.value)}
            />
            <Input
              label="Meta title bawaan"
              hint={`${(draft.default_meta_title ?? '').length} karakter. Google biasanya menampilkan sekitar 60.`}
              value={draft.default_meta_title ?? ''}
              onChange={(event) => set('default_meta_title', event.target.value)}
            />
            <Textarea
              label="Meta description bawaan"
              rows={3}
              hint={`${(draft.default_meta_description ?? '').length} karakter. Google biasanya menampilkan sekitar 155.`}
              value={draft.default_meta_description ?? ''}
              onChange={(event) => set('default_meta_description', event.target.value)}
            />
          </div>
        </Panel>

        <Panel title="Chatbot">
          <Textarea
            label="Ringkasan untuk chatbot"
            rows={4}
            hint="Fakta singkat yang selalu dibaca chatbot. Dokumen panjang masukkan ke Basis pengetahuan."
            value={draft.chatbot_knowledge_base ?? ''}
            onChange={(event) => set('chatbot_knowledge_base', event.target.value)}
          />
        </Panel>

        <div>
          <Button type="submit" busy={saving}>
            Simpan pengaturan
          </Button>
        </div>
      </form>

      <WhatsAppSetupCard defaultNumber={draft.whatsapp_number} />
    </div>
  );
}
