import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, isMockMode } from '@/lib/api';
import { ApiError } from '@/types/api';
import { PhotosField } from '@/features/admin/PhotosField';
import { PageHeader, Panel } from '@/features/admin/AdminUI';
import { useToast } from '@/components/ui/Toast';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Checkbox, FormError, Input, Select, Textarea } from '@/components/ui/Field';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { CAT_CARE_AREAS, CAT_HOUSINGS } from '@/types/domain';
import type { AgeCategory, CatDraft, CatPhoto, CatStatus, YesNo } from '@/types/domain';

const thisYear = new Date().getFullYear();

/** Tebakan kategori dari tahun lahir. Umur hanya diketahui per tahun, jadi selisih satu tahun dianggap remaja. */
function categoryFor(year: number): AgeCategory {
  const years = thisYear - year;
  if (years <= 0) return 'Kitten';
  if (years === 1) return isMockMode ? 'Kitten' : 'Remaja';
  return isMockMode && years >= 10 ? 'Senior' : 'Dewasa';
}

const empty: CatDraft = {
  shelter_id: null,
  name: '',
  age_display: 'Dewasa',
  age_months: 24,
  age_category: 'Dewasa',
  birth_year: thisYear - 2,
  gender: 'Jantan',
  story: '',
  personality_tags: [],
  health_notes: '',
  care_needs: '',
  status: 'Tersedia',
  is_vaccinated: null,
  is_sterilized: null,
  is_hypoallergenic: null,
  energy_score: 3,
  sociability_score: 3,
  friendliness_score: 3,
  energy_level: 'Tinggi',
  compatible_with_kids: 'Ya',
  compatible_with_cats: 'Ya',
  requires_cat_companion: 'Tidak',
  needs_regular_play: 'Ya',
  req_experience: 'Pemula',
  is_in_cafe: 'Ya',
  // Default backend hanya Indoor, padahal sebagian besar kucing kafe bisa di
  // semua area. Admin mencentang ulang kalau kucingnya memang terbatas.
  req_housing: [...CAT_HOUSINGS],
  req_care_area: [...CAT_CARE_AREAS],
  scratching_score: 0,
  biting_score: 0,
  deceased_date: null,
  is_simulated: false,
  weight_kg: null,
};

const statusOptions: { value: CatStatus; label: string }[] = [
  { value: 'Tersedia', label: 'Tersedia untuk adopsi' },
  { value: 'Dalam proses', label: 'Dalam proses adopsi' },
  { value: 'Diadopsi', label: 'Sudah diadopsi' },
  { value: 'Hanya di Kafe', label: 'Penghuni kafe (tidak dibuka untuk adopsi)' },
];

/** Tag tampilan diturunkan dari kolom yang sama dengan yang dipakai pencocokan. */
const tagsFrom = (draft: CatDraft) =>
  [
    draft.compatible_with_kids === 'Ya' && 'Ramah anak',
    draft.compatible_with_cats === 'Ya' && 'Bisa dengan kucing lain',
    draft.requires_cat_companion === 'Ya' && 'Butuh teman kucing',
    draft.needs_regular_play === 'Ya' && 'Suka bermain',
    draft.energy_level === 'Tinggi' ? 'Aktif' : 'Kalem',
    draft.req_experience === 'Pemula' && 'Cocok pemula',
  ].filter((tag): tag is string => Boolean(tag));

function ChoiceGroup<T extends string>({
  legend,
  hint,
  options,
  value,
  onChange,
}: {
  legend: string;
  hint: string;
  options: readonly T[];
  value: T[];
  onChange: (value: T[]) => void;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-semibold text-ink">{legend}</legend>
      <p className="text-[13px] text-mute">{hint}</p>
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        {options.map((option) => (
          <Checkbox
            key={option}
            label={option}
            checked={value.includes(option)}
            onChange={(event) =>
              onChange(
                event.target.checked
                  ? options.filter((item) => item === option || value.includes(item))
                  : value.filter((item) => item !== option),
              )
            }
          />
        ))}
      </div>
    </fieldset>
  );
}

function ScoreSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null | undefined;
  onChange: (value: number) => void;
}) {
  return (
    <Select label={label} value={value ?? 0} onChange={(e) => onChange(Number(e.target.value))}>
      <option value={0}>0, tidak pernah</option>
      {[1, 2, 3, 4, 5].map((score) => (
        <option key={score} value={score}>
          {score} dari 5
        </option>
      ))}
    </Select>
  );
}

function YesNoSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: YesNo | null | undefined;
  onChange: (value: YesNo) => void;
}) {
  return (
    <Select
      label={label}
      value={value ?? 'Tidak'}
      onChange={(e) => onChange(e.target.value as YesNo)}
    >
      <option value="Ya">Ya</option>
      <option value="Tidak">Tidak</option>
    </Select>
  );
}

const savedPhotos = (photos: CatPhoto[]) =>
  [...photos]
    .sort(
      (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order,
    )
    .map((photo) => photo.photo_url);

export function AdminCatFormPage() {
  const { catId } = useParams();
  const editing = Boolean(catId);
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<CatDraft>(empty);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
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
    setDraft({
      ...empty,
      ...rest,
      care_needs: rest.care_needs ?? rest.health_notes ?? '',
      friendliness_score: rest.friendliness_score ?? rest.sociability_score ?? 3,
      energy_level: rest.energy_level ?? ((rest.energy_score ?? 3) >= 4 ? 'Tinggi' : 'Rendah'),
    });
    setPhotoUrls(savedPhotos(photos));
    setPhotoFiles([]);
  }, [existing.data]);

  const set = <K extends keyof CatDraft>(key: K, value: CatDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    // Batas ini sama dengan createCatSchema di cuking-be.
    const problems = [
      draft.name.trim().length < 1 && 'Nama kucing wajib diisi.',
      (draft.story ?? '').trim().length < 10 && 'Cerita minimal 10 karakter.',
      (draft.care_needs ?? '').trim().length < 3 && 'Catatan perawatan minimal 3 karakter.',
      !draft.req_housing?.length && 'Pilih minimal satu jenis hunian.',
      !draft.req_care_area?.length && 'Pilih minimal satu area perawatan.',
      photoUrls.length + photoFiles.length === 0 && 'Tambahkan minimal satu foto.',
      draft.deceased_date &&
        draft.birth_year &&
        Number(draft.deceased_date.slice(0, 4)) < draft.birth_year &&
        'Tanggal wafat tidak boleh sebelum tahun lahir.',
    ].filter(Boolean);
    if (problems.length > 0) {
      setError(problems.join(' '));
      return;
    }
    setError(null);
    setSaving(true);
    const before = existing.data ? savedPhotos(existing.data.photos) : [];
    const body: CatDraft = {
      ...draft,
      photo_files: photoFiles,
      photo_urls: photoUrls.join('\n') === before.join('\n') ? undefined : photoUrls,
      health_notes: draft.care_needs ?? null,
      sociability_score: draft.friendliness_score ?? 3,
      energy_score: draft.energy_level === 'Tinggi' ? 4 : 2,
      personality_tags: tagsFrom(draft),
      age_months: draft.birth_year ? (thisYear - draft.birth_year) * 12 : draft.age_months,
      age_display: draft.age_category,
    };
    try {
      if (editing) await api.cats.update(catId as string, body);
      else await api.cats.create(body);
      toast.show(editing ? 'Perubahan tersimpan.' : 'Kucing baru ditambahkan.');
      void queryClient.invalidateQueries({ queryKey: ['cats'] });
      void queryClient.invalidateQueries({ queryKey: ['cat', catId] });
      navigate('/admin/kucing');
    } catch (cause) {
      setError(
        cause instanceof ApiError && cause.message
          ? `Gagal menyimpan: ${cause.message}`
          : 'Gagal menyimpan. Coba lagi.',
      );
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
        error={existing.error}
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
        <div className="grid gap-5">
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
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <YesNoSelect
                label="Tinggal di kafe"
                value={draft.is_in_cafe}
                onChange={(value) => set('is_in_cafe', value)}
              />
              <Select
                label="Jenis kelamin"
                value={draft.gender}
                onChange={(e) => set('gender', e.target.value as 'Jantan' | 'Betina')}
              >
                <option value="Jantan">Jantan</option>
                <option value="Betina">Betina</option>
              </Select>
              <Input
                label="Tahun lahir"
                type="number"
                min={2000}
                max={thisYear + 1}
                value={draft.birth_year ?? ''}
                onChange={(e) => {
                  const year = e.target.value ? Number(e.target.value) : undefined;
                  set('birth_year', year);
                  // Kategori ikut tahun lahir supaya keduanya tidak bertentangan.
                  // Pengelola tetap bisa menggantinya kalau umur aslinya diketahui.
                  if (year && year >= 2000 && year <= thisYear)
                    set('age_category', categoryFor(year));
                }}
              />
              <Select
                label="Kategori usia"
                hint="Terisi dari tahun lahir, boleh diganti."
                value={draft.age_category}
                onChange={(e) => set('age_category', e.target.value as AgeCategory)}
              >
                <option value="Kitten">Kitten</option>
                {isMockMode ? null : <option value="Remaja">Remaja</option>}
                <option value="Dewasa">Dewasa</option>
                {isMockMode ? <option value="Senior">Senior</option> : null}
              </Select>
              <Input
                label="Berat badan (kg)"
                type="number"
                min={0}
                max={30}
                step={0.1}
                value={draft.weight_kg ?? ''}
                onChange={(e) => set('weight_kg', e.target.value ? Number(e.target.value) : null)}
              />
              <Input
                className="sm:col-span-2"
                label="Tanggal wafat"
                type="date"
                hint="Kosongkan kalau kucing masih hidup. Kalau diisi, kucing tidak bisa diajukan untuk adopsi."
                value={draft.deceased_date ?? ''}
                onChange={(e) => set('deceased_date', e.target.value || null)}
              />
            </div>
            <Textarea
              label="Cerita"
              required
              rows={5}
              hint="Minimal 10 karakter. Tampil di halaman profil kucing."
              value={draft.story ?? ''}
              onChange={(e) => set('story', e.target.value)}
            />
            <Textarea
              label="Catatan perawatan dan kesehatan"
              required
              rows={3}
              hint="Minimal 3 karakter. Misalnya vaksin, steril, atau makanan khusus."
              value={draft.care_needs ?? ''}
              onChange={(e) => set('care_needs', e.target.value)}
            />
          </Panel>
        </div>

        <div className="grid gap-5">
          <Panel title="Sifat dan kecocokan" className="grid gap-5">
            <p className="-mt-2 text-sm text-body">
              Dipakai screening untuk mencocokkan kucing dengan rumah calon adopter.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Keramahan"
                value={draft.friendliness_score ?? 3}
                onChange={(e) => set('friendliness_score', Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((score) => (
                  <option key={score} value={score}>
                    {score} dari 5
                  </option>
                ))}
              </Select>
              <Select
                label="Energi"
                value={draft.energy_level ?? 'Tinggi'}
                onChange={(e) => set('energy_level', e.target.value as 'Rendah' | 'Tinggi')}
              >
                <option value="Rendah">Rendah, suka santai</option>
                <option value="Tinggi">Tinggi, suka bermain</option>
              </Select>
              <YesNoSelect
                label="Cocok dengan anak"
                value={draft.compatible_with_kids}
                onChange={(value) => set('compatible_with_kids', value)}
              />
              <YesNoSelect
                label="Cocok dengan kucing lain"
                value={draft.compatible_with_cats}
                onChange={(value) => set('compatible_with_cats', value)}
              />
              <YesNoSelect
                label="Butuh teman kucing"
                value={draft.requires_cat_companion}
                onChange={(value) => set('requires_cat_companion', value)}
              />
              <YesNoSelect
                label="Perlu diajak main rutin"
                value={draft.needs_regular_play}
                onChange={(value) => set('needs_regular_play', value)}
              />
              <Select
                label="Pengalaman adopter"
                value={draft.req_experience ?? 'Pemula'}
                onChange={(e) =>
                  set('req_experience', e.target.value as 'Pemula' | 'Berpengalaman')
                }
              >
                <option value="Pemula">Cocok untuk pemula</option>
                <option value="Berpengalaman">Butuh yang berpengalaman</option>
              </Select>
              <ScoreSelect
                label="Kebiasaan mencakar"
                value={draft.scratching_score}
                onChange={(value) => set('scratching_score', value)}
              />
              <ScoreSelect
                label="Kebiasaan menggigit"
                value={draft.biting_score}
                onChange={(value) => set('biting_score', value)}
              />
            </div>
            <ChoiceGroup
              legend="Hunian yang cocok"
              hint="Adopter dengan hunian lain mendapat skor lebih rendah."
              options={CAT_HOUSINGS}
              value={draft.req_housing ?? []}
              onChange={(value) => set('req_housing', value)}
            />
            <ChoiceGroup
              legend="Area perawatan yang cocok"
              hint="Centang semua area yang aman untuk kucing ini."
              options={CAT_CARE_AREAS}
              value={draft.req_care_area ?? []}
              onChange={(value) => set('req_care_area', value)}
            />
            <Checkbox
              label="Tandai sebagai data simulasi"
              description="Dipakai tim data untuk membedakan data latihan."
              checked={draft.is_simulated}
              onChange={(e) => set('is_simulated', e.target.checked)}
            />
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
            <PhotosField
              urls={photoUrls}
              onUrlsChange={setPhotoUrls}
              files={photoFiles}
              onFilesChange={setPhotoFiles}
            />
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
