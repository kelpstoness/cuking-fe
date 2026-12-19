import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox, FormError, Input, RupiahInput } from '@/components/ui/Field';
import { ImageField } from '@/components/ui/ImageField';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { withReportCode } from '@/lib/api/errorCodes';
import type { Menu } from '@/types/domain';

export function MenuForm({
  menu,
  categories,
  onClose,
}: {
  menu: Menu | null;
  categories: string[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [name, setName] = useState(menu?.name ?? '');
  const [category, setCategory] = useState(menu?.category ?? '');
  const [price, setPrice] = useState<number | null>(menu ? menu.price : null);
  const [description, setDescription] = useState(menu?.description ?? '');
  const [available, setAvailable] = useState(menu?.is_available ?? true);
  const [bestSeller, setBestSeller] = useState(Boolean(menu?.is_best_seller));
  const [imageUrl, setImageUrl] = useState(menu?.image_url ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: () => {
      const body = {
        name: name.trim(),
        category: category.trim(),
        price: price ?? 0,
        is_available: available,
        is_best_seller: bestSeller,
        description: description.trim(),
      };
      const image_url = imageUrl.trim() || null;
      if (!menu) return api.menus.create({ ...body, image_url }, file);
      // Foto hanya ikut dikirim kalau diganti, supaya menu dengan beberapa foto tidak terpotong.
      const changed = image_url !== (menu.image_url ?? null);
      return api.menus.update(menu.id, changed ? { ...body, image_url } : body, file);
    },
    onSuccess: async () => {
      // Ditunggu supaya tabel di balik dialog sudah berisi data baru saat dialog tertutup.
      await queryClient.invalidateQueries({ queryKey: ['menus'] });
      toast.show(menu ? 'Menu diperbarui.' : 'Menu ditambahkan.');
      onClose();
    },
    onError: (cause) =>
      setError(withReportCode('Menu gagal disimpan. Cek isian dan foto, lalu coba lagi.', cause)),
  });

  return (
    <Dialog open size="md" onClose={onClose} title={menu ? `Ubah ${menu.name}` : 'Tambah menu'}>
      <form
        className="grid gap-5"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim().length < 2) return setError('Nama menu minimal 2 karakter.');
          if (category.trim().length < 2) return setError('Kategori minimal 2 karakter.');
          if (price === null || !Number.isInteger(price) || price <= 0) {
            return setError('Isi harga lebih dari Rp0.');
          }
          setError(null);
          save.mutate();
        }}
      >
        <Input
          label="Nama menu"
          required
          maxLength={150}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Kategori"
            required
            maxLength={50}
            list="kategori-menu"
            hint="Pilih yang ada atau ketik kategori baru."
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          />
          <datalist id="kategori-menu">
            {categories.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
          <RupiahInput label="Harga (Rp)" required value={price} onChange={setPrice} />
        </div>
        <Input
          label="Keterangan singkat"
          hint="Opsional. Contoh: espresso, susu, gula aren."
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        <ImageField
          label="Foto menu"
          hint="Opsional. JPG, PNG, atau WebP. Maksimal 3 MB."
          url={imageUrl}
          onUrlChange={setImageUrl}
          file={file}
          onFileChange={setFile}
        />
        <div className="grid gap-3">
          <Checkbox
            label="Tersedia"
            checked={available}
            onChange={(event) => setAvailable(event.target.checked)}
          />
          <Checkbox
            label="Best seller (tampil di beranda)"
            checked={bestSeller}
            onChange={(event) => setBestSeller(event.target.checked)}
          />
        </div>
        <FormError>{error}</FormError>
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" busy={save.isPending}>
            Simpan menu
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
