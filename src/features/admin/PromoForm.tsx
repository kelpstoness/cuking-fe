import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox, FormError, Input, Textarea } from '@/components/ui/Field';
import { ImageField } from '@/components/ui/ImageField';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { withReportCode } from '@/lib/api/errorCodes';
import { localDate } from '@/lib/format';
import type { Promo } from '@/types/domain';

/** `promo` kosong berarti menambah promo baru. */
export function PromoForm({ promo, onClose }: { promo: Promo | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [title, setTitle] = useState(promo?.title ?? '');
  const [description, setDescription] = useState(promo?.description ?? '');
  const [start, setStart] = useState(promo?.start_date.slice(0, 10) ?? localDate(new Date()));
  const [end, setEnd] = useState(
    promo?.end_date.slice(0, 10) ?? localDate(new Date(Date.now() + 30 * 86_400_000)),
  );
  const [active, setActive] = useState(promo?.is_active ?? false);
  // Promo baru mulai tanpa gambar. Gambar contoh yang terisi otomatis mudah lupa diganti.
  const [imageUrl, setImageUrl] = useState(promo?.image_url ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: () => {
      const body = {
        title: title.trim(),
        description: description.trim(),
        start_date: start,
        end_date: end,
        is_active: active,
      };
      const image_url = imageUrl.trim();
      if (!promo) {
        return api.promos.create(
          { ...body, description: body.description || null, image_url },
          file,
        );
      }
      // Gambar hanya ikut dikirim kalau diganti.
      const changed = image_url !== '' && image_url !== promo.image_url;
      return api.promos.update(promo.id, changed ? { ...body, image_url } : body, file);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['promos'] });
      toast.show(promo ? 'Promo diperbarui.' : 'Promo disimpan.');
      onClose();
    },
    onError: (cause) =>
      setError(
        withReportCode('Promo gagal disimpan. Cek isian dan gambar, lalu coba lagi.', cause),
      ),
  });

  return (
    <Dialog open size="md" onClose={onClose} title={promo ? `Ubah ${promo.title}` : 'Tambah promo'}>
      <form
        className="grid gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (title.trim().length < 4) return setError('Judul promo minimal 4 karakter.');
          if (!start || !end) return setError('Isi tanggal mulai dan berakhir.');
          if (end < start) {
            return setError('Tanggal berakhir tidak boleh sebelum tanggal mulai.');
          }
          // Halaman menu publik selalu menampilkan gambar promo.
          if (!file && !imageUrl.trim()) return setError('Unggah gambar promo atau isi URL-nya.');
          setError(null);
          save.mutate();
        }}
      >
        <Input
          label="Judul promo"
          required
          maxLength={150}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <Textarea
          label="Keterangan"
          rows={2}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          hint="Opsional. Syarat singkat, misalnya berlaku untuk dine in."
        />
        <div className="grid gap-5 sm:grid-cols-2">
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
        </div>
        {/* Pratinjau dibatasi lebarnya supaya tombol simpan tetap terlihat tanpa menggulir jauh. */}
        <div className="sm:max-w-xs">
          <ImageField
            label="Gambar promo"
            url={imageUrl}
            onUrlChange={setImageUrl}
            file={file}
            onFileChange={setFile}
          />
        </div>
        <Checkbox
          label="Aktif, tampilkan di halaman menu selama tanggalnya berlaku"
          checked={active}
          onChange={(event) => setActive(event.target.checked)}
        />
        <FormError>{error}</FormError>
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" busy={save.isPending}>
            Simpan promo
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
