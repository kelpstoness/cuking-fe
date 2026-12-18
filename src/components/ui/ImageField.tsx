import { useEffect, useId, useState } from 'react';
import { ImageIcon } from '@phosphor-icons/react';
import { FormError, Input } from '@/components/ui/Field';
import { imageProblem } from '@/lib/imageProblem';

/** Kalau ada berkas, berkas dipakai dan URL diabaikan. */
export function ImageField({
  label,
  url,
  onUrlChange,
  file,
  onFileChange,
  maxMb = 3,
  hint = `JPG, PNG, atau WebP. Maksimal ${maxMb} MB.`,
}: {
  label: string;
  url: string;
  onUrlChange: (url: string) => void;
  file: File | null;
  onFileChange: (file: File | null) => void;
  maxMb?: number;
  hint?: string;
}) {
  const id = useId();
  const [preview, setPreview] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const shown = preview ?? (url || null);

  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1.5 text-sm font-semibold text-ink">{label}</legend>
      {shown ? (
        <img src={shown} alt="" className="aspect-4/3 w-full rounded-photo bg-track object-cover" />
      ) : (
        <div className="grid aspect-4/3 w-full place-items-center rounded-photo bg-track text-mute">
          <ImageIcon size={32} aria-hidden />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor={id}
          className="inline-flex min-h-11 items-center rounded-control border-[1.5px] border-ink bg-white px-4 text-[15px] font-semibold hover:bg-track"
        >
          {file ? 'Ganti berkas' : 'Unggah berkas'}
        </label>
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => {
            const picked = event.target.files?.[0];
            event.target.value = '';
            if (!picked) return;
            const message = imageProblem(picked, maxMb);
            setProblem(message);
            if (!message) onFileChange(picked);
          }}
        />
        {file ? (
          <>
            <span className="min-w-0 truncate text-sm text-body">{file.name}</span>
            <button
              type="button"
              onClick={() => onFileChange(null)}
              className="min-h-11 text-sm font-semibold text-brick underline underline-offset-4"
            >
              Batal
            </button>
          </>
        ) : null}
      </div>
      <p className="text-[13px] text-mute">{hint}</p>
      <FormError>{problem}</FormError>
      {!file ? (
        <Input
          label="Atau URL gambar"
          value={url}
          onChange={(event) => onUrlChange(event.target.value)}
        />
      ) : null}
    </fieldset>
  );
}
