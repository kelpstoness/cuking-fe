import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { PageHeader, Panel } from '@/features/admin/AdminUI';
import { ImageField } from '@/components/ui/ImageField';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { ErrorState, LoadingState } from '@/components/ui/States';
import type { SiteSettings } from '@/types/domain';

export function AdminSettingsPage() {
  const settings = useSiteSettings();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [draft, setDraft] = useState<Partial<SiteSettings>>({});
  const [saving, setSaving] = useState(false);
  const [hero, setHero] = useState<File | null>(null);
  const [logo, setLogo] = useState<File | null>(null);

  useEffect(() => {
    if (settings.data) setDraft(settings.data);
  }, [settings.data]);

  const set = (key: keyof SiteSettings, value: string) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.site.update(draft);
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

        <Panel title="Gambar">
          <div className="grid gap-5 md:grid-cols-2">
            <ImageField
              label="Gambar hero"
              hint="Disimpan di server, tapi beranda saat ini memakai foto bawaan. JPG, PNG, atau WebP, maksimal 5 MB."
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
    </div>
  );
}
