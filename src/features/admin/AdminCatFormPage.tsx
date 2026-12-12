import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, isMockMode } from '@/lib/api';
import { PageHeader, Panel } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Checkbox, FormError, Input, Select, Textarea } from '@/components/ui/Field';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { cn } from '@/lib/cn';
import type { AgeCategory, CatDraft, CatStatus } from '@/types/domain';

const tagOptions = [
  'Ramah',
  'Manja',
  'Kalem',
  'Pemalu',
  'Suka Bermain',
  'Soliter',
  'Vokal',
  'Rakus',
];

const empty: CatDraft = {
  shelter_id: 'shl-01',
  name: '',
  age_display: 'Dewasa',
  age_months: 24,
  age_category: 'Dewasa',
  gender: 'Jantan',
  story: '',
  personality_tags: [],
  health_notes: '',
  status: 'Tersedia',
  is_vaccinated: true,
  is_sterilized: false,
  is_hypoallergenic: false,
  energy_score: 3,
  sociability_score: 3,
  is_simulated: false,
  photo_url: '/media/cats/tuna.webp',
  weight_kg: 3.5,
};

export function AdminCatFormPage() {
  const { catId } = useParams();
  const editing = Boolean(catId);
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<CatDraft>(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const existing = useQuery({
    queryKey: ['cat', catId],
    queryFn: () => api.cats.get(catId as string),
    enabled: editing,
  });

  const shelters = useQuery({ queryKey: ['shelters'], queryFn: () => api.shelters.list() });

  useEffect(() => {
    if (!existing.data) return;
    const { id: _id, created_at: _c, updated_at: _u, photos, shelter: _s, ...rest } = existing.data;
    setDraft({ ...rest, photo_url: photos[0]?.photo_url ?? empty.photo_url });
  }, [existing.data]);

  const set = <K extends keyof CatDraft>(key: K, value: CatDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const toggleTag = (tag: string) =>
    setDraft((prev) => ({
      ...prev,
      personality_tags: prev.personality_tags.includes(tag)
        ? prev.personality_tags.filter((item) => item !== tag)
        : [...prev.personality_tags, tag],
    }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (draft.name.trim().length < 2) {
      setError('Nama kucing minimal 2 karakter.');
      return;
    }
    if (draft.personality_tags.length === 0) {
      setError('Pilih minimal satu sifat supaya filter katalog berguna.');
      return;
    }
    setSaving(true);
    try {
      if (editing) await api.cats.update(catId as string, draft);
      else await api.cats.create(draft);
      toast.show(editing ? 'Perubahan tersimpan.' : 'Kucing baru ditambahkan.');
      void queryClient.invalidateQueries({ queryKey: ['cats'] });
      navigate('/admin/kucing');
    } catch {
      setError('Gagal menyimpan. Coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  if (editing && existing.isPending) return <LoadingState label="Memuat data kucing" rows={5} />;
  if (editing && existing.isError) {
    return (
      <ErrorState
        description="Data kucing tidak bisa dimuat."
        onRetry={() => void existing.refetch()}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title={editing ? `Ubah data ${existing.data?.name ?? 'kucing'}` : 'Tambah kucing'}
        description="Langsung tampil di halaman publik setelah disimpan."
        action={
          <ButtonLink to="/admin/kucing" variant="secondary">
            Semua kucing
          </ButtonLink>
        }
      />

      <form
        onSubmit={(event) => void save(event)}
        className="grid items-start gap-5 xl:grid-cols-2"
        noValidate
      >
        <Panel title="Identitas" className="grid gap-5">
          <Input
            label="Nama"
            required
            value={draft.name}
            onChange={(e) => set('name', e.target.value)}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Status"
              value={draft.status}
              onChange={(e) => set('status', e.target.value as CatStatus)}
            >
              <option value="Tersedia">Tersedia</option>
              <option value="Hanya di Kafe">Hanya di kafe</option>
              <option value="Diadopsi">Diadopsi</option>
            </Select>
            <Select
              label="Jenis kelamin"
              value={draft.gender}
              onChange={(e) => set('gender', e.target.value as 'Jantan' | 'Betina')}
            >
              <option value="Jantan">Jantan</option>
              <option value="Betina">Betina</option>
            </Select>
            <Select
              label="Kategori usia"
              value={draft.age_category}
              onChange={(e) => set('age_category', e.target.value as AgeCategory)}
            >
              <option value="Kitten">Kitten</option>
              <option value="Dewasa">Dewasa</option>
              <option value="Senior">Senior</option>
            </Select>
            <Input
              label="Usia tampil"
              hint="Contoh: Kitten, Dewasa, atau 8 bulan"
              value={draft.age_display}
              onChange={(e) => set('age_display', e.target.value)}
            />
          </div>

          <fieldset>
            <legend className="text-sm font-semibold text-ink">Sifat</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {tagOptions.map((tag) => {
                const active = draft.personality_tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    aria-pressed={active}
                    className={cn(
                      'min-h-11 rounded-full border px-4 text-sm font-medium transition-colors sm:min-h-9',
                      active
                        ? 'border-green bg-green text-white'
                        : 'border-field bg-white text-ink hover:bg-track',
                    )}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <Textarea
            label="Cerita rescue"
            rows={5}
            value={draft.story ?? ''}
            onChange={(e) => set('story', e.target.value)}
          />
          <Textarea
            label="Catatan kesehatan"
            value={draft.health_notes ?? ''}
            onChange={(e) => set('health_notes', e.target.value)}
          />
        </Panel>

        <div className="flex flex-col gap-5">
          <Panel title="Skor dan kelengkapan" className="grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Tingkat energi"
                value={draft.energy_score ?? 3}
                onChange={(e) => set('energy_score', Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((score) => (
                  <option key={score} value={score}>
                    {score} dari 5
                  </option>
                ))}
              </Select>
              <Select
                label="Sosialisasi"
                value={draft.sociability_score ?? 3}
                onChange={(e) => set('sociability_score', Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((score) => (
                  <option key={score} value={score}>
                    {score} dari 5
                  </option>
                ))}
              </Select>
            </div>
            <Input
              label="Usia dalam bulan"
              type="number"
              min={1}
              value={draft.age_months ?? ''}
              onChange={(e) => set('age_months', Number(e.target.value))}
              hint="Dipakai untuk filter dan perhitungan kecocokan."
            />
            <Input
              label="Berat badan (kg)"
              type="number"
              min={0}
              step="0.1"
              value={draft.weight_kg ?? ''}
              onChange={(e) => set('weight_kg', Number(e.target.value))}
              hint="Dipakai cuking-be untuk perhitungan AI."
            />
            <div className="flex flex-col gap-3">
              {isMockMode ? (
                <>
                  <Checkbox
                    label="Sudah vaksin"
                    checked={draft.is_vaccinated ?? false}
                    onChange={(e) => set('is_vaccinated', e.target.checked)}
                  />
                  <Checkbox
                    label="Sudah steril"
                    checked={draft.is_sterilized ?? false}
                    onChange={(e) => set('is_sterilized', e.target.checked)}
                  />
                  <Checkbox
                    label="Bulu relatif aman untuk alergi"
                    checked={draft.is_hypoallergenic ?? false}
                    onChange={(e) => set('is_hypoallergenic', e.target.checked)}
                  />
                </>
              ) : null}
              <Checkbox
                label="Tandai sebagai data simulasi"
                description="Dipakai tim data untuk membedakan data latihan."
                checked={draft.is_simulated}
                onChange={(e) => set('is_simulated', e.target.checked)}
              />
            </div>
          </Panel>

          <Panel title="Foto dan asal" className="grid gap-5">
            <Select
              label="Shelter"
              value={draft.shelter_id ?? ''}
              onChange={(e) => set('shelter_id', e.target.value || null)}
            >
              <option value="">Tanpa shelter</option>
              {shelters.data?.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name}
                </option>
              ))}
            </Select>
            <Input
              label="URL foto utama"
              value={draft.photo_url ?? ''}
              onChange={(e) => set('photo_url', e.target.value)}
              hint="Path aset atau URL gambar."
            />
            {draft.photo_url ? (
              <img
                src={draft.photo_url}
                alt="Pratinjau foto"
                className="aspect-4/3 w-full rounded-photo object-cover"
              />
            ) : null}
          </Panel>

          <FormError>{error}</FormError>

          <div className="flex gap-3">
            <Button type="submit" busy={saving}>
              Simpan
            </Button>
            <Button variant="secondary" onClick={() => navigate('/admin/kucing')}>
              Batal
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
