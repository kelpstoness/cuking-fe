import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/types/api';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

/** Tombol unduh template dan impor spreadsheet. Format dibaca cuking-be: xlsx, xls, atau csv. */
export function SheetImport({
  noun,
  queryKey,
  template,
  importFile,
}: {
  noun: string;
  queryKey: string;
  template: () => Promise<{ blob: Blob; name: string }>;
  importFile: (file: File) => Promise<{ imported_count: number }>;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const message = (error: unknown, fallback: string) =>
    error instanceof ApiError && error.message ? error.message : fallback;

  const download = useMutation({
    mutationFn: template,
    onSuccess: ({ blob, name }) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      link.click();
      URL.revokeObjectURL(url);
    },
    onError: (error) => toast.show(message(error, 'Template gagal diunduh.'), 'gagal'),
  });
  const upload = useMutation({
    mutationFn: importFile,
    onSuccess: (result) => {
      toast.show(`${result.imported_count} ${noun} diimpor.`);
      void queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
    onError: (error) => toast.show(message(error, 'Berkas gagal diimpor.'), 'gagal'),
  });

  return (
    <>
      <Button variant="secondary" busy={download.isPending} onClick={() => download.mutate()}>
        Unduh template
      </Button>
      <Button variant="secondary" busy={upload.isPending} onClick={() => fileRef.current?.click()}>
        Impor Excel
      </Button>
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        aria-label={`Berkas impor ${noun}`}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) upload.mutate(file);
          event.target.value = '';
        }}
      />
    </>
  );
}
