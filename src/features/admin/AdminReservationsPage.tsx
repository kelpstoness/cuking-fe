import { useEffect, useRef, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { api } from '@/lib/api';
import { useDebounced } from '@/lib/useDebounced';
import {
  ConfirmDelete,
  PageHeader,
  Panel,
  RowActions,
  StatTiles,
  Table,
  Td,
  Toolbar,
  Tr,
  ViewButton,
} from '@/features/admin/AdminUI';
import { Button, ButtonAnchor, IconButton } from '@/components/ui/Button';
import { Input, SearchField, Select, Textarea } from '@/components/ui/Field';
import { FilterChips } from '@/components/ui/FilterChips';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { StatusTag } from '@/components/ui/StatusTag';
import { statusLabel } from '@/lib/statusLabel';
import { useToast } from '@/components/ui/Toast';
import {
  hariTanggal,
  jamSingkat,
  localDate,
  nomorLokal,
  parseDateOnly,
  waLink,
} from '@/lib/format';
import { RESERVATION_STATUSES } from '@/types/domain';
import type { Reservation, ReservationStatus } from '@/types/domain';

function DetailPanel({
  row,
  onRemoved,
  onClose,
}: {
  row: Reservation;
  onRemoved: () => void;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [status, setStatus] = useState<ReservationStatus>(row.status);
  const [table, setTable] = useState(row.table_number ?? '');
  const [notes, setNotes] = useState(row.admin_notes ?? '');
  const [confirming, setConfirming] = useState(false);

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['reservations'] });
  const box = useRef<HTMLDivElement>(null);

  // Di bawah 1280 px panel ada di bawah daftar, jauh dari tombol yang diklik.
  // Gulir ke panel supaya klik terasa ada hasilnya, lalu pindahkan fokus ke sana.
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia('(min-width: 80rem)').matches) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  }, []);

  const update = useMutation({
    mutationFn: () =>
      api.reservations.update(row.id, {
        status,
        table_number: table || null,
        admin_notes: notes || null,
      }),
    onSuccess: () => {
      toast.show('Reservasi diperbarui.');
      refresh();
    },
    onError: () => toast.show('Reservasi gagal diperbarui.', 'gagal'),
  });
  const remove = useMutation({
    mutationFn: () => api.reservations.remove(row.id),
    onSuccess: () => {
      toast.show('Reservasi dihapus.');
      onRemoved();
      refresh();
    },
    onError: () => toast.show('Reservasi gagal dihapus.', 'gagal'),
  });

  const info = [
    ['Pemesan', row.customer_name],
    ['WhatsApp', nomorLokal(row.whatsapp_number)],
    ['Jadwal', `${hariTanggal(row.reservation_date)}, ${jamSingkat(row.reservation_time)}`],
    ['Tamu', `${row.guest_count} orang${row.table_area ? `, ${row.table_area}` : ''}`],
    ['Catatan', row.special_requests ?? '-'],
  ];

  return (
    <div
      ref={box}
      tabIndex={-1}
      aria-label={`Detail reservasi ${row.reservation_code}`}
      className="scroll-mt-20 outline-none xl:sticky xl:top-6"
    >
      <Panel title={row.reservation_code}>
        <dl className="grid gap-2 border-b border-line pb-5 text-sm">
          {info.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[5rem_1fr] gap-3">
              <dt className="text-mute">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            update.mutate();
          }}
          className="mt-5 grid gap-4"
        >
          <Select
            label="Status"
            hint="Terlihat pemesan di halaman cek reservasi."
            value={status}
            onChange={(event) => setStatus(event.target.value as ReservationStatus)}
          >
            {RESERVATION_STATUSES.map((item) => (
              <option key={item} value={item}>
                {statusLabel(item)}
              </option>
            ))}
          </Select>
          <Input
            label="Nomor meja"
            maxLength={20}
            value={table}
            onChange={(event) => setTable(event.target.value)}
          />
          <Textarea
            label="Catatan admin"
            rows={2}
            maxLength={1000}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
          <Button type="submit" busy={update.isPending}>
            Simpan perubahan
          </Button>
          <ButtonAnchor
            variant="secondary"
            href={waLink(
              row.whatsapp_number,
              `Halo ${row.customer_name}, kami dari Bilik Kucing soal reservasi ${row.reservation_code}.`,
            )}
          >
            Hubungi lewat WhatsApp
          </ButtonAnchor>
          <Button variant="ghost" className="text-brick!" onClick={() => setConfirming(true)}>
            Hapus reservasi
          </Button>
          <Button variant="ghost" className="xl:hidden" onClick={onClose}>
            Tutup detail
          </Button>
        </form>
        <ConfirmDelete
          open={confirming}
          title={`Hapus ${row.reservation_code}?`}
          description="Pemesan tidak bisa lagi mengecek reservasi ini."
          busy={remove.isPending}
          onCancel={() => setConfirming(false)}
          onConfirm={() => remove.mutate()}
        />
      </Panel>
    </div>
  );
}

export function AdminReservationsPage() {
  const today = localDate(new Date());
  const [date, setDate] = useState(today);
  const [status, setStatus] = useState<ReservationStatus | 'semua'>('semua');
  const [search, setSearch] = useState('');
  const term = useDebounced(search.trim());
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Pencarian berlaku untuk semua tanggal: admin biasanya hanya pegang nama atau kode.
  const dateFilter = term ? undefined : date || undefined;

  const list = useQuery({
    queryKey: ['reservations', 'admin', { status, dateFilter, search: term, page }],
    queryFn: () =>
      api.reservations.list({
        status,
        reservation_date: dateFilter,
        search: term,
        page,
        limit: 10,
      }),
    placeholderData: keepPreviousData,
  });
  const todayList = useQuery({
    queryKey: ['reservations', 'admin', 'today', today],
    queryFn: () => api.reservations.list({ reservation_date: today, limit: 100 }),
  });
  const waiting = useQuery({
    queryKey: ['reservations', 'admin', 'waiting'],
    queryFn: () => api.reservations.list({ status: 'Menunggu Konfirmasi', limit: 1 }),
  });

  const active =
    todayList.data?.items.filter(
      (row) => row.status === 'Menunggu Konfirmasi' || row.status === 'Dikonfirmasi',
    ) ?? [];
  const selected = list.data?.items.find((row) => row.id === selectedId) ?? null;

  const shiftDate = (offset: number) => {
    const next = parseDateOnly(date || today);
    next.setDate(next.getDate() + offset);
    setDate(localDate(next));
    setPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Reservasi"
        description="Konfirmasi meja lewat WhatsApp, lalu tandai selesai atau tidak hadir."
        action={
          <SearchField
            label="Cari nama, WhatsApp, atau kode"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        }
      />

      <StatTiles
        items={[
          {
            label: 'Menunggu konfirmasi',
            value: waiting.data?.total ?? '-',
            note: 'Semua tanggal',
          },
          { label: 'Reservasi aktif hari ini', value: todayList.data ? active.length : '-' },
          {
            label: 'Tamu hari ini',
            value: todayList.data ? active.reduce((sum, row) => sum + row.guest_count, 0) : '-',
            note: 'Dari reservasi aktif',
          },
          {
            label: 'Tidak hadir hari ini',
            value:
              todayList.data?.items.filter((row) => row.status === 'Tidak Hadir').length ?? '-',
          },
        ]}
      />

      <Toolbar>
        <FilterChips
          label="Status reservasi"
          options={[
            { value: 'semua' as const, label: 'Semua' },
            ...RESERVATION_STATUSES.map((value) => ({ value, label: statusLabel(value) })),
          ]}
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          <IconButton label="Hari sebelumnya" onClick={() => shiftDate(-1)}>
            <CaretLeftIcon size={18} />
          </IconButton>
          <input
            type="date"
            aria-label="Tanggal reservasi"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setPage(1);
            }}
            className="min-h-11 rounded-control border border-field bg-white px-3 text-base sm:min-h-9 sm:text-sm"
          />
          <IconButton label="Hari berikutnya" onClick={() => shiftDate(1)}>
            <CaretRightIcon size={18} />
          </IconButton>
          {date ? (
            <Button variant="ghost" size="sm" onClick={() => setDate('')}>
              Semua tanggal
            </Button>
          ) : null}
        </div>
      </Toolbar>

      <div
        className={
          selected ? 'grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]' : undefined
        }
      >
        <div className="min-w-0">
          {list.isPending ? <LoadingState label="Memuat reservasi" rows={5} /> : null}
          {list.isError ? (
            <ErrorState
              description="Reservasi gagal dimuat."
              onRetry={() => void list.refetch()}
              error={list.error}
            />
          ) : null}
          {list.data && list.data.items.length === 0 ? (
            <EmptyState
              title="Tidak ada reservasi"
              description={
                dateFilter
                  ? `Belum ada yang cocok untuk ${hariTanggal(dateFilter)}.`
                  : 'Coba ubah kata kunci atau statusnya.'
              }
            />
          ) : null}
          {list.data && list.data.items.length > 0 ? (
            <>
              <Table
                label="Daftar reservasi"
                head={['Pemesan', 'Jadwal', 'Tamu', 'Area', 'Status', '']}
              >
                {list.data.items.map((row) => (
                  <Tr key={row.id} selected={row.id === selectedId}>
                    <Td>
                      <button
                        type="button"
                        onClick={() => setSelectedId(row.id === selectedId ? null : row.id)}
                        aria-expanded={row.id === selectedId}
                        className="min-h-11 text-left underline-offset-4 hover:underline"
                      >
                        <span className="block font-semibold">{row.customer_name}</span>
                        <span className="block text-[13px] text-mute">{row.reservation_code}</span>
                      </button>
                    </Td>
                    <Td className="whitespace-nowrap tabular-nums">
                      <span className="font-medium">{jamSingkat(row.reservation_time)}</span>
                      <span className="block text-[13px] text-mute">
                        {hariTanggal(row.reservation_date)}
                      </span>
                    </Td>
                    <Td className="tabular-nums">{row.guest_count}</Td>
                    <Td>
                      {row.table_area ?? '-'}
                      {row.table_number ? (
                        <span className="block text-[13px] text-mute">{row.table_number}</span>
                      ) : null}
                    </Td>
                    <Td>
                      <StatusTag status={row.status} />
                    </Td>
                    <Td>
                      <RowActions>
                        <ViewButton
                          name={`reservasi ${row.customer_name}`}
                          onClick={() => setSelectedId(row.id)}
                        />
                      </RowActions>
                    </Td>
                  </Tr>
                ))}
              </Table>
              <Pagination
                page={list.data.page}
                total={list.data.total}
                perPage={10}
                onChange={setPage}
              />
            </>
          ) : null}
        </div>
        {selected ? (
          <DetailPanel
            key={selected.id}
            row={selected}
            onRemoved={() => setSelectedId(null)}
            onClose={() => setSelectedId(null)}
          />
        ) : null}
      </div>
    </div>
  );
}
