import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { useMenus } from '@/features/menu/useMenus';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { PageHeader, Panel } from '@/features/admin/AdminUI';
import {
  computePromoTotals,
  HtmPromoDialog,
  makeSettingsId,
  MAX_HTM_PRICE,
  validatePromoDraft,
} from '@/features/admin/HtmPromoDialog';
import type { PromoDraft, PromoFieldError } from '@/features/admin/HtmPromoDialog';
import { WhatsAppSetupCard } from '@/features/admin/WhatsAppSetupCard';
import { Button, IconButton } from '@/components/ui/Button';
import { Input, RupiahInput, Textarea } from '@/components/ui/Field';
import { FilterChips } from '@/components/ui/FilterChips';
import { ImageField } from '@/components/ui/ImageField';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { rupiah } from '@/lib/format';
import type { SiteSettings } from '@/types/domain';

type SettingsTab = 'kafe' | 'catroom' | 'seo' | 'whatsapp';

interface RuleDraft {
  id: string;
  title: string;
  description: string;
}

interface RuleFieldError {
  title?: string;
  description?: string;
}

const MAX_HTM_PROMOS = 20;
const MAX_CAT_RULES = 30;

function tabFromHash(hash: string): SettingsTab {
  if (hash === '#whatsapp') return 'whatsapp';
  if (hash === '#catroom') return 'catroom';
  if (hash === '#seo') return 'seo';
  return 'kafe';
}

export function AdminSettingsPage() {
  const location = useLocation();
  const settings = useSiteSettings();
  const menus = useMenus();
  const menuList = menus.data ?? [];
  const menuMap = new Map(menuList.map((m) => [m.id, m]));
  const queryClient = useQueryClient();
  const toast = useToast();
  const [tab, setTab] = useState<SettingsTab>(() => tabFromHash(location.hash));
  const [draft, setDraft] = useState<Partial<SiteSettings>>({});
  const [htmNormal, setHtmNormal] = useState<number | null>(null);
  const [maxGuests, setMaxGuests] = useState('');
  const [htmPromos, setHtmPromos] = useState<PromoDraft[]>([]);
  const [catRules, setCatRules] = useState<RuleDraft[]>([]);
  const [editingPromo, setEditingPromo] = useState<PromoDraft | 'baru' | null>(null);
  const [htmError, setHtmError] = useState<string | undefined>();
  const [maxGuestsError, setMaxGuestsError] = useState<string | undefined>();
  const [promoErrors, setPromoErrors] = useState<Record<string, PromoFieldError>>({});
  const [ruleErrors, setRuleErrors] = useState<Record<string, RuleFieldError>>({});
  const [saving, setSaving] = useState(false);
  const [hero, setHero] = useState<File | null>(null);
  const [logo, setLogo] = useState<File | null>(null);

  useEffect(() => {
    if (location.hash) {
      setTab(tabFromHash(location.hash));
    }
  }, [location.hash]);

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
          choice_groups: (item.choice_groups ?? []).map((group, groupIndex) => ({
            id: `htm-group-${index}-${groupIndex}-${group.label}`,
            label: group.label,
            pick_count: String(group.pick_count || 1),
            options: (group.options ?? []).map((opt, optIndex) => ({
              id: `htm-opt-${index}-${groupIndex}-${optIndex}-${opt.menu_id}`,
              menu_id: opt.menu_id,
              variant_label: opt.variant_label ?? '',
            })),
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
      const { error, sanitized } = validatePromoDraft(item, htmNormal, menuMap);
      if (sanitized) {
        sanitizedPromos.push(sanitized);
      } else {
        nextPromoErrors[item.id] = error;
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
      setTab('catroom');
      toast.show('Periksa isian di tab Catroom Area.', 'gagal');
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

  const catroomIssueCount =
    (htmError ? 1 : 0) +
    (maxGuestsError ? 1 : 0) +
    Object.keys(promoErrors).length +
    Object.keys(ruleErrors).length;

  return (
    <div>
      <PageHeader
        title="Pengaturan situs"
        description="Dipakai di header, footer, halaman tentang, dan tombol WhatsApp."
      />

      <div className="mb-6">
        <FilterChips<SettingsTab>
          label="Bagian pengaturan"
          options={[
            { value: 'kafe', label: 'Kafe & Kontak' },
            {
              value: 'catroom',
              label: 'Catroom Area',
              count: catroomIssueCount > 0 ? catroomIssueCount : undefined,
            },
            { value: 'seo', label: 'SEO & Chatbot' },
            { value: 'whatsapp', label: 'WhatsApp' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'whatsapp' ? (
        <WhatsAppSetupCard defaultNumber={draft.whatsapp_number} className="mt-0" />
      ) : (
        <form onSubmit={(event) => void save(event)} className="grid gap-5">
          {tab === 'kafe' ? (
            <>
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
            </>
          ) : null}

          {tab === 'catroom' ? (
            <>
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
                      <p className="mt-0.5 text-[13px] text-mute tabular-nums">
                        {htmPromos.length} paket (maksimal {MAX_HTM_PROMOS}). Klik Ubah untuk
                        mengatur isi menu dan grup pilihan.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={htmPromos.length >= MAX_HTM_PROMOS}
                      onClick={() => setEditingPromo('baru')}
                    >
                      <PlusIcon size={16} aria-hidden />
                      Tambah paket
                    </Button>
                  </div>

                  {htmPromos.length === 0 ? (
                    <p className="mt-4 text-sm text-mute">Belum ada paket promo HTM.</p>
                  ) : (
                    <ul className="mt-4 divide-y divide-line rounded-control border border-line bg-white">
                      {htmPromos.map((item) => {
                        const err = promoErrors[item.id];
                        const { effectivePrice, savingsMin, savingsMax } = computePromoTotals(
                          item,
                          htmNormal,
                          menuMap,
                        );
                        const summary = [
                          `${item.htm_quantity || 1}x HTM`,
                          item.items.length > 0 ? `${item.items.length} menu tetap` : null,
                          item.choice_groups.length > 0
                            ? `${item.choice_groups.length} grup pilihan`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(' · ');
                        const firstError = err
                          ? Object.values(err).find((msg) => Boolean(msg))
                          : undefined;

                        return (
                          <li
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-semibold text-ink">
                                {item.title || 'Paket tanpa nama'}
                              </p>
                              <p className="mt-0.5 text-xs text-mute tabular-nums">{summary}</p>
                              {firstError ? (
                                <p role="alert" className="mt-1 text-xs text-brick">
                                  {firstError}
                                </p>
                              ) : null}
                            </div>
                            <div className="text-right tabular-nums">
                              <p className="text-sm font-semibold text-ink">
                                {effectivePrice !== null ? rupiah(effectivePrice) : 'Belum diatur'}
                              </p>
                              {savingsMax > 0 ? (
                                <p className="text-xs font-semibold text-green">
                                  {savingsMin === savingsMax
                                    ? `Hemat ${rupiah(savingsMax)}`
                                    : savingsMin > 0
                                      ? `Hemat ${rupiah(savingsMin)} - ${rupiah(savingsMax)}`
                                      : `Hemat hingga ${rupiah(savingsMax)}`}
                                </p>
                              ) : null}
                            </div>
                            <div className="flex items-center gap-1">
                              <IconButton
                                label={`Ubah ${item.title || 'paket'}`}
                                onClick={() => setEditingPromo(item)}
                              >
                                <PencilSimpleIcon size={18} />
                              </IconButton>
                              <IconButton
                                danger
                                label={`Hapus ${item.title || 'paket'}`}
                                onClick={() => {
                                  setHtmPromos((prev) => prev.filter((row) => row.id !== item.id));
                                  clearPromoError(item.id);
                                }}
                              >
                                <TrashIcon size={18} />
                              </IconButton>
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
                    {catRules.length} aturan (maksimal {MAX_CAT_RULES}). Tampil di halaman Tentang
                    dan ringkasan reservasi Catroom Area.
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={catRules.length >= MAX_CAT_RULES}
                    onClick={() =>
                      setCatRules((prev) => [
                        ...prev,
                        { id: makeSettingsId('cat-rule'), title: '', description: '' },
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
                            onChange={(event) =>
                              updateRule(rule.id, { description: event.target.value })
                            }
                          />
                          <div>
                            <Button
                              type="button"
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
            </>
          ) : null}

          {tab === 'seo' ? (
            <>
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
            </>
          ) : null}

          <div>
            <Button type="submit" busy={saving}>
              Simpan pengaturan
            </Button>
          </div>
        </form>
      )}

      {editingPromo ? (
        <HtmPromoDialog
          initial={editingPromo === 'baru' ? null : editingPromo}
          htmNormal={htmNormal}
          menuList={menuList}
          onClose={() => setEditingPromo(null)}
          onSave={(savedPromo) => {
            setHtmPromos((prev) =>
              editingPromo === 'baru'
                ? [...prev, savedPromo]
                : prev.map((row) => (row.id === savedPromo.id ? savedPromo : row)),
            );
            clearPromoError(savedPromo.id);
            setEditingPromo(null);
          }}
        />
      ) : null}
    </div>
  );
}
