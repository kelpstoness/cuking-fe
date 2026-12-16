import { sizedPhoto } from '@/lib/catPhoto';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SheetImport } from '@/features/admin/SheetImport';
import { api } from '@/lib/api';
import { ConfirmDelete, PageHeader, Panel } from '@/features/admin/AdminUI';
import { ImageField } from '@/components/ui/ImageField';
import { useToast } from '@/components/ui/Toast';
import { Button, IconButton } from '@/components/ui/Button';
import { Checkbox, Input, Switch, Textarea } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { TrashIcon } from '@phosphor-icons/react';
import { localDate, tanggal } from '@/lib/format';
import type { Promo } from '@/types/domain';

export function AdminPromoPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('/media/menu/drink-1.webp');
  const [start, setStart] = useState(() => localDate(new Date()));
  const [end, setEnd] = useState(() => localDate(new Date(Date.now() + 30 * 86_400_000)));
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [target, setTarget] = useState<Promo | null>(null);

  const promos = useQuery({ queryKey: ['promos', 'admin'], queryFn: () => api.promos.list(false) });

  const create = useMutation({
    mutationFn: () =>
      api.promos.create(
        {
          title,
          image_url: imageUrl,
          start_date: start,
          end_date: end,
          is_active: active,
          description: description.trim() || null,
        },
        file,
      ),
    onSuccess: () => {
      toast.show('Promo disimpan.');
      setTitle('');
      setDescription('');
      setFile(null);
      void queryClient.invalidateQueries({ queryKey: ['promos'] });
    },
    onError: () => toast.show('Gagal menyimpan promo.', 'gagal'),
  });

  const toggle = useMutation({
    mutationFn: (row: Promo) => api.promos.update(row.id, { is_active: !row.is_active }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['promos'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.promos.remove(id),
    onSuccess: () => {
      toast.show('Promo dihapus.');
      setTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['promos'] });
    },
  });

  return (
    <div>
      <PageHeader
        title="Promo"
        description="Promo hanya tampil di halaman publik kalau statusnya aktif dan tanggal berakhirnya belum lewat."
        action={
          <SheetImport
            noun="promo"
            queryKey="promos"
            template={() => api.promos.template()}
            importFile={(file) => api.promos.importFile(file)}
          />
        }
      />

      <Panel className="mb-5">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (title.trim().length < 4) {
              toast.show('Judul promo minimal 4 karakter.', 'gagal');
              return;
            }
            if (end < start) {
              toast.show('Tanggal berakhir tidak boleh sebelum tanggal mulai.', 'gagal');
              return;
            }
            create.mutate();
          }}
          className="grid gap-5 sm:grid-cols-2"
        >
          <Input
            label="Judul promo"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
          <Textarea
            className="sm:col-span-2"
            label="Keterangan"
            rows={2}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            hint="Opsional. Syarat singkat, misalnya berlaku untuk dine in."
          />
          <div className="sm:col-span-2 sm:max-w-md">
            <ImageField
              label="Gambar promo"
              url={imageUrl}
              onUrlChange={setImageUrl}
              file={file}
              onFileChange={setFile}
            />
          </div>
          <Input
            label="Berlaku mulai"
            type="date"
            value={start}
            onChange={(event) => setStart(event.target.value)}
          />
          <Input
            label="Sampai"
            type="date"
            value={end}
            onChange={(event) => setEnd(event.target.value)}
          />
          <Checkbox
            label="Aktifkan sekarang"
            checked={active}
            onChange={(event) => setActive(event.target.checked)}
          />
          <Button type="submit" busy={create.isPending} className="sm:justify-self-end">
            Tambah promo
          </Button>
        </form>
      </Panel>

      {promos.isPending ? <LoadingState label="Memuat promo" rows={3} /> : null}
      {promos.isError ? (
        <ErrorState
          description="Promo gagal dimuat."
          onRetry={() => void promos.refetch()}
          error={promos.error}
        />
      ) : null}
      {promos.data && promos.data.length === 0 ? (
        <EmptyState
          title="Belum ada promo"
          description="Promo yang aktif tampil di atas halaman menu publik."
        />
      ) : null}

      {promos.data && promos.data.length > 0 ? (
        <ul className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {promos.data.map((row) => (
            <li
              key={row.id}
              className="flex flex-col overflow-hidden rounded-card border border-line bg-white"
            >
              <img
                src={sizedPhoto(row.image_url, 640)}
                alt=""
                className="aspect-video w-full object-cover"
              />
              <div className="flex-1 p-5">
                <p className="text-lg leading-snug font-semibold">{row.title}</p>
                <p className="mt-1 text-sm text-body">
                  {tanggal(row.start_date)} sampai {tanggal(row.end_date)}
                </p>
              </div>
              <div className="flex items-center gap-2.5 border-t border-line px-5 py-3 text-sm">
                <Switch
                  label={`Promo ${row.title} aktif`}
                  checked={row.is_active}
                  onChange={() => toggle.mutate(row)}
                />
                <span className="flex-1">{row.is_active ? 'Aktif' : 'Nonaktif'}</span>
                <IconButton
                  danger
                  label={`Hapus promo ${row.title}`}
                  onClick={() => setTarget(row)}
                >
                  <TrashIcon size={18} />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <ConfirmDelete
        open={Boolean(target)}
        title="Hapus promo?"
        description="Promo hilang dari halaman publik."
        busy={remove.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => target && remove.mutate(target.id)}
      />
    </div>
  );
}
