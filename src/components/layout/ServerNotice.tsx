import { WarningCircleIcon } from '@phosphor-icons/react';
import { useQueryClient } from '@tanstack/react-query';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { ApiError } from '@/types/api';

/**
 * Pengaturan situs dimuat di setiap halaman, jadi kegagalannya jadi tanda paling
 * awal bahwa server tidak bisa dihubungi. Tanpa pemberitahuan ini, pengguna
 * hanya melihat daftar kosong atau tombol masuk yang gagal tanpa alasan.
 */
export function ServerNotice() {
  const { error, isFetching } = useSiteSettings();
  const queryClient = useQueryClient();
  const down = error && (!(error instanceof ApiError) || error.status >= 500);
  if (!down) return null;

  return (
    <div role="status" className="animate-drawer border-b border-tang/50 bg-cream">
      <div className="wrap flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm text-ink">
        <WarningCircleIcon size={18} weight="fill" className="shrink-0 text-brick" aria-hidden />
        <p className="min-w-0 flex-1">
          Server kafe sedang tidak bisa dihubungi. Daftar kucing, menu, dan masuk akun mungkin gagal
          sementara.
        </p>
        <button
          type="button"
          disabled={isFetching}
          onClick={() => queryClient.invalidateQueries()}
          className="min-h-9 font-semibold underline underline-offset-4 disabled:opacity-60"
        >
          {isFetching ? 'Mencoba lagi…' : 'Coba lagi'}
        </button>
      </div>
    </div>
  );
}
