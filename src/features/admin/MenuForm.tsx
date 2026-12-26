import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { Button, IconButton } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Checkbox, FormError, Input, RupiahInput } from '@/components/ui/Field';
import { ImageField } from '@/components/ui/ImageField';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { withReportCode } from '@/lib/api/errorCodes';
import type { Menu } from '@/types/domain';

interface VariantDraft {
  id: string;
  label: string;
  price: number | null;
}

const MAX_VARIANTS = 10;
const MAX_MENU_PRICE = 10_000_000;
const makeVariantId = () => `var-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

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
  const [variants, setVariants] = useState<VariantDraft[]>(
    (menu?.variants ?? []).map((v, index) => ({
      id: `var-init-${index}-${v.label}`,
      label: v.label,
      price: v.price,
    })),
  );
  const [description, setDescription] = useState(menu?.description ?? '');
  const [available, setAvailable] = useState(menu?.is_available ?? true);
  const [bestSeller, setBestSeller] = useState(Boolean(menu?.is_best_seller));
  const [imageUrl, setImageUrl] = useState(menu?.image_url ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateVariant = (id: string, patch: Partial<VariantDraft>) =>
    setVariants((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const save = useMutation({
    mutationFn: () => {
      const normalizedVariants = variants.map((v) => ({
        label: v.label.trim(),
        price: v.price ?? 0,
      }));
      const hasVariants = normalizedVariants.length > 0;
      const body = {
        name: name.trim(),
        category: category.trim(),
        ...(price === null && hasVariants ? {} : { price: price ?? 0 }),
        variants: normalizedVariants,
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

          const seen = new Set<string>();
          for (let i = 0; i < variants.length; i += 1) {
            const label = variants[i].label.trim();
            if (!label || label.length > 30) {
              return setError(`Varian #${i + 1}: isi label 1 sampai 30 karakter.`);
            }
            const key = label.toLowerCase();
            if (seen.has(key)) {
              return setError(`Label varian "${label}" tidak boleh duplikat.`);
            }
            seen.add(key);
            const vPrice = variants[i].price;
            if (
              vPrice === null ||
              !Number.isInteger(vPrice) ||
              vPrice < 0 ||
              vPrice > MAX_MENU_PRICE
            ) {
              return setError(`Varian "${label}": isi harga Rp0 sampai Rp10.000.000.`);
            }
          }

          if (variants.length === 0) {
            if (price === null || !Number.isInteger(price) || price <= 0) {
              return setError('Isi harga lebih dari Rp0.');
            }
          } else if (
            price !== null &&
            (!Number.isInteger(price) || price < 0 || price > MAX_MENU_PRICE)
          ) {
            return setError('Harga dasar harus Rp0 sampai Rp10.000.000.');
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
          <RupiahInput
            label="Harga (Rp)"
            required={variants.length === 0}
            hint={
              variants.length > 0
                ? 'Kosongkan untuk otomatis memakai harga varian terendah.'
                : undefined
            }
            value={price}
            onChange={setPrice}
          />
        </div>

        <fieldset className="grid gap-3 rounded-control border border-line bg-cream/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <legend className="text-sm font-semibold text-ink">Varian harga</legend>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={variants.length >= MAX_VARIANTS}
              onClick={() =>
                setVariants((prev) => [...prev, { id: makeVariantId(), label: '', price: null }])
              }
            >
              <PlusIcon size={15} weight="bold" aria-hidden />
              Tambah varian
            </Button>
          </div>
          {variants.length === 0 ? (
            <p className="text-xs text-mute">
              Opsional. Misalnya R / L atau Hot / Iced. Maksimal 10 varian.
            </p>
          ) : (
            <ul className="grid gap-3">
              {variants.map((variant, index) => (
                <li
                  key={variant.id}
                  className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_auto] items-end gap-2.5 rounded-control border border-line bg-white p-3"
                >
                  <Input
                    label="Label"
                    maxLength={30}
                    placeholder="R, L, Hot"
                    value={variant.label}
                    onChange={(event) => updateVariant(variant.id, { label: event.target.value })}
                  />
                  <RupiahInput
                    label="Harga (Rp)"
                    value={variant.price}
                    onChange={(nextPrice) => updateVariant(variant.id, { price: nextPrice })}
                  />
                  <IconButton
                    danger
                    label={`Hapus varian ${index + 1}`}
                    onClick={() =>
                      setVariants((prev) => prev.filter((row) => row.id !== variant.id))
                    }
                  >
                    <TrashIcon size={18} />
                  </IconButton>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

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
