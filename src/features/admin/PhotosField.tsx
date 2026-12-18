import { useEffect, useId, useState } from 'react';
import { ImageIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { FormError, Input } from '@/components/ui/Field';
import { imageProblem } from '@/lib/imageProblem';
import { sizedPhoto } from '@/lib/catPhoto';

const MAX_PHOTOS = 5;
const MAX_MB = 5;
const action = 'min-h-11 text-left text-sm font-semibold underline underline-offset-4 sm:min-h-8';

function FilePreview({ file }: { file: File }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return (
    <img src={url} alt="" className="aspect-square w-full rounded-photo bg-track object-cover" />
  );
}

/** Foto kucing untuk carousel di profil. Foto pertama jadi foto utama di galeri. */
export function PhotosField({
  urls,
  onUrlsChange,
  files,
  onFilesChange,
}: {
  urls: string[];
  onUrlsChange: (urls: string[]) => void;
  files: File[];
  onFilesChange: (files: File[]) => void;
}) {
  const id = useId();
  const [link, setLink] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const picking = files.length > 0;

  const pick = (picked: File[]) => {
    const bad = picked.map((file) => imageProblem(file, MAX_MB)).find(Boolean);
    const next = [...files, ...picked];
    if (bad) return setProblem(bad);
    if (next.length > MAX_PHOTOS) return setProblem(`Maksimal ${MAX_PHOTOS} foto per kucing.`);
    setProblem(null);
    onFilesChange(next);
  };

  const addLink = () => {
    if (!URL.canParse(link.trim(), window.location.origin) || !link.trim()) {
      return setProblem('URL gambar tidak valid.');
    }
    if (urls.length >= MAX_PHOTOS) return setProblem(`Maksimal ${MAX_PHOTOS} foto per kucing.`);
    setProblem(null);
    onUrlsChange([...urls, link.trim()]);
    setLink('');
  };

  const tools = (index: number, makePrimary: () => void, remove: () => void) => (
    <div className="mt-1.5 flex flex-col items-start">
      {index === 0 ? (
        <span className="inline-flex min-h-11 items-center text-sm text-body sm:min-h-8">
          Foto utama
        </span>
      ) : (
        <button type="button" onClick={makePrimary} className={action}>
          Jadikan utama
        </button>
      )}
      <button
        type="button"
        onClick={remove}
        aria-label={`Hapus foto ${index + 1}`}
        className={`${action} text-brick`}
      >
        Hapus
      </button>
    </div>
  );

  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1.5 text-sm font-semibold text-ink">Foto</legend>
      {picking || urls.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {picking
            ? files.map((file, index) => (
                <li key={`${file.name}-${file.lastModified}-${index}`}>
                  <FilePreview file={file} />
                  {tools(
                    index,
                    () => onFilesChange([file, ...files.filter((item) => item !== file)]),
                    () => onFilesChange(files.filter((item) => item !== file)),
                  )}
                </li>
              ))
            : urls.map((url, index) => (
                <li key={`${url}-${index}`}>
                  <img
                    src={sizedPhoto(url, 320)}
                    alt=""
                    className="aspect-square w-full rounded-photo bg-track object-cover"
                  />
                  {tools(
                    index,
                    () => onUrlsChange([url, ...urls.filter((_, at) => at !== index)]),
                    () => onUrlsChange(urls.filter((_, at) => at !== index)),
                  )}
                </li>
              ))}
        </ul>
      ) : (
        <div className="grid aspect-4/3 w-full place-items-center rounded-photo bg-track text-mute">
          <ImageIcon size={32} aria-hidden />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor={id}
          className="inline-flex min-h-11 items-center rounded-control border-[1.5px] border-ink bg-white px-4 text-[15px] font-semibold focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-green hover:bg-track"
        >
          {picking ? 'Tambah berkas' : 'Unggah foto'}
          <input
            id={id}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => {
              const picked = [...(event.target.files ?? [])];
              event.target.value = '';
              if (picked.length > 0) pick(picked);
            }}
          />
        </label>
        {picking ? (
          <Button variant="ghost" onClick={() => onFilesChange([])}>
            Batalkan unggahan
          </Button>
        ) : null}
      </div>
      <p className="text-[13px] text-mute">
        Sampai {MAX_PHOTOS} foto. JPG, PNG, atau WebP, maksimal {MAX_MB} MB per foto.
      </p>
      {picking && urls.length > 0 ? (
        <p className="rounded-control bg-cream px-3.5 py-3 text-sm text-ink">
          Setelah disimpan, {urls.length} foto lama diganti semuanya oleh foto yang diunggah. Kalau
          foto lama masih dipakai, unggah lagi bersama foto baru.
        </p>
      ) : null}
      <FormError>{problem}</FormError>
      {picking ? null : (
        <div className="flex items-end gap-2.5">
          <Input
            className="flex-1"
            label="Atau tambah lewat URL"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              addLink();
            }}
          />
          <Button variant="secondary" onClick={addLink}>
            Tambah
          </Button>
        </div>
      )}
    </fieldset>
  );
}
