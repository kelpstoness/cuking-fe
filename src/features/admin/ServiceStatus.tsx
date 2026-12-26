import { useQuery } from '@tanstack/react-query';
import { Panel } from '@/features/admin/AdminUI';
import { Button } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { api, isMockMode } from '@/lib/api';
import { cn } from '@/lib/cn';
import type { ServiceState } from '@/types/domain';

const labels: Record<ServiceState, string> = {
  connected: 'Terhubung',
  degraded: 'Bermasalah',
  disconnected: 'Tidak terhubung',
  unconfigured: 'Belum diatur',
};

const uptime = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  if (hours < 1) return 'kurang dari 1 jam';
  return hours < 48 ? `${hours} jam` : `${Math.floor(hours / 24)} hari`;
};

/** Mode contoh tidak punya server, jadi panel ini hanya muncul di mode live. */
export function ServiceStatus({ className = 'mb-6' }: { className?: string }) {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => api.security.health(),
    enabled: !isMockMode,
    retry: false,
  });
  if (isMockMode) return null;

  return (
    <Panel className={className}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl text-ink">Status layanan</h2>
        <Button
          variant="secondary"
          size="sm"
          busy={health.isFetching}
          onClick={() => void health.refetch()}
        >
          Periksa ulang
        </Button>
      </div>
      {health.isPending ? <LoadingState label="Memeriksa layanan" rows={2} /> : null}
      {health.isError ? (
        <ErrorState
          description="Server melaporkan gangguan, kemungkinan di database atau Redis."
          onRetry={() => void health.refetch()}
          error={health.error}
        />
      ) : null}
      {health.data ? (
        <>
          <dl className="grid gap-x-10 text-[15px] sm:grid-cols-2 xl:grid-cols-3">
            {health.data.services.map(({ name, state }) => (
              <div key={name} className="flex justify-between gap-4 border-t border-line py-2.5">
                <dt className="text-body">{name}</dt>
                <dd
                  className={cn(
                    'font-semibold',
                    state === 'connected' && 'text-green',
                    state === 'unconfigured' && 'text-mute',
                    (state === 'degraded' || state === 'disconnected') && 'text-brick',
                  )}
                >
                  {labels[state]}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[13px] text-mute">
            Server sudah menyala {uptime(health.data.uptime_seconds)}.
          </p>
        </>
      ) : null}
    </Panel>
  );
}
