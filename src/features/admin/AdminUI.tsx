import { EyeIcon } from '@phosphor-icons/react';
import { Children, cloneElement, createContext, isValidElement, use } from 'react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Dialog } from '@/components/ui/Dialog';
import { Button, ButtonLink, IconButton, IconLink } from '@/components/ui/Button';
import { sizedPhoto } from '@/lib/catPhoto';
import { cn } from '@/lib/cn';

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl">
        <h1 className="text-3xl leading-tight text-ink sm:text-[2rem]">{title}</h1>
        {description ? <p className="mt-1 text-[15px] text-body">{description}</p> : null}
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2.5">{action}</div> : null}
    </div>
  );
}

export function Toolbar({ children }: { children: ReactNode }) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      {children}
    </div>
  );
}

export function Panel({
  title,
  className,
  children,
}: {
  title?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn('rounded-card border border-line bg-white p-5 sm:p-6', className)}>
      {title ? <h2 className="mb-4 text-xl text-ink">{title}</h2> : null}
      {children}
    </section>
  );
}

export function StatTiles({
  items,
}: {
  items: {
    label: string;
    value: ReactNode;
    note?: string;
    icon?: ReactNode;
    /** Halaman tempat angka ini ditindaklanjuti. Seluruh kartu jadi tautan. */
    to?: string;
    /** Catatan yang perlu perhatian, misalnya red flag, diberi warna bata. */
    alert?: boolean;
  }[];
}) {
  return (
    <dl className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className={cn(
            'relative animate-rise rounded-card border border-line bg-white p-4 sm:p-5',
            item.to &&
              'transition-[border-color,box-shadow] focus-within:shadow-raised hover:border-field hover:shadow-raised',
          )}
        >
          <dt className="flex items-center justify-between gap-2 text-sm font-medium text-mute">
            {item.to ? (
              <Link to={item.to} className="after:absolute after:inset-0">
                {item.label}
              </Link>
            ) : (
              item.label
            )}
            {item.icon ? (
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-green"
              >
                {item.icon}
              </span>
            ) : null}
          </dt>
          <dd className="mt-1 font-display text-3xl leading-tight font-extrabold tabular-nums">
            {item.value}
          </dd>
          {item.note ? (
            <dd
              className={cn(
                'mt-0.5 text-[13px]',
                item.alert ? 'font-semibold text-brick' : 'text-body',
              )}
            >
              {item.note}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

/** Tabel digeser di bingkainya sendiri; bingkai bisa difokus untuk pengguna keyboard. */
/** Judul kolom dibagikan ke tiap sel supaya di HP baris bisa tampil sebagai kartu berlabel. */
const HeadContext = createContext<ReactNode[]>([]);

export function Table({
  head,
  minWidth = '44rem',
  label = 'Tabel data',
  children,
}: {
  head: ReactNode[];
  minWidth?: string;
  label?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="rounded-card border border-line bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green sm:overflow-x-auto"
    >
      {/* Di bawah 640 px tabel lebar membuat kolom status dan tombol tersembunyi di kanan,
          jadi tiap baris ditumpuk menjadi kartu dengan label kolom di kiri. */}
      {/* Peran tabel ditulis eksplisit: Safari membuang semantik tabel saat display diubah. */}
      <table
        role="table"
        className="w-full border-collapse text-sm max-sm:block sm:min-w-(--table-min)"
        style={{ '--table-min': minWidth } as CSSProperties}
      >
        <thead className="bg-bone max-sm:sr-only">
          <tr role="row">
            {head.map((cell, index) => (
              <th
                key={index}
                scope="col"
                role="columnheader"
                className="px-4 py-3 text-left text-[13px] font-semibold whitespace-nowrap text-mute first:pl-5 last:pr-5"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="max-sm:block">
          <HeadContext value={head}>{children}</HeadContext>
        </tbody>
      </table>
    </div>
  );
}

export function Tr({ selected, children }: { selected?: boolean; children: ReactNode }) {
  const head = use(HeadContext);
  const cells = Children.toArray(children).map((child, index) =>
    isValidElement(child)
      ? cloneElement(child as ReactElement<{ label?: ReactNode; first?: boolean }>, {
          label: head[index],
          first: index === 0,
        })
      : child,
  );
  return (
    <tr
      role="row"
      className={cn(
        'border-t border-line max-sm:block max-sm:px-4 max-sm:py-3 max-sm:first:border-t-0',
        selected && 'bg-track',
      )}
    >
      {cells}
    </tr>
  );
}

export function Td({
  children,
  className,
  label,
  first,
}: {
  children: ReactNode;
  className?: string;
  /** Diisi Tr dari judul kolom. */
  label?: ReactNode;
  first?: boolean;
}) {
  // Sel pertama jadi judul kartu, sel tanpa judul kolom (tombol aksi) rata kanan.
  const showLabel = !first && Boolean(label);
  return (
    <td
      role="cell"
      className={cn(
        'px-4 py-3 align-middle first:pl-5 last:pr-5 max-sm:px-0 max-sm:first:pl-0 max-sm:last:pr-0',
        first
          ? 'max-sm:block max-sm:pt-0 max-sm:pb-2'
          : cn(
              'max-sm:flex max-sm:items-center max-sm:gap-4',
              label
                ? 'max-sm:justify-between max-sm:py-1.5'
                : 'max-sm:justify-end max-sm:pt-2 max-sm:pb-0',
            ),
        className,
      )}
    >
      {showLabel ? (
        <span className="shrink-0 text-[13px] text-mute sm:hidden" aria-hidden>
          {label}
        </span>
      ) : null}
      {showLabel ? <div className="min-w-0 text-right sm:text-left">{children}</div> : children}
    </td>
  );
}

export function RowActions({ children }: { children: ReactNode }) {
  return <div className="flex justify-end gap-2">{children}</div>;
}

export function ConfirmDelete({
  open,
  title,
  description,
  onCancel,
  onConfirm,
  busy,
}: {
  open: boolean;
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
  busy?: boolean;
}) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      description={`${description} Tindakan ini tidak bisa dibatalkan.`}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Kembali
          </Button>
          <Button variant="danger" onClick={onConfirm} busy={busy}>
            Hapus
          </Button>
        </>
      }
    />
  );
}

/** Membuka halaman publiknya di tab baru supaya posisi di panel tidak hilang. */
export function ViewLink({ to, name }: { to: string; name: string }) {
  return (
    <IconLink to={to} newTab label={`Lihat ${name} di situs`}>
      <EyeIcon size={18} />
    </IconLink>
  );
}

export function ViewButton({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <IconButton label={`Lihat ${name}`} onClick={onClick}>
      <EyeIcon size={18} />
    </IconButton>
  );
}

/** Isi lengkap satu baris tanpa masuk ke mode ubah. */
export function DetailDialog({
  title,
  image,
  rows = [],
  publicPath,
  onClose,
  children,
}: {
  title: string;
  image?: string | null;
  rows?: [label: string, value: ReactNode][];
  /** Halaman situs tempat data ini tampil. Kosongkan kalau belum tampil di publik. */
  publicPath?: string;
  onClose: () => void;
  children?: ReactNode;
}) {
  return (
    <Dialog
      open
      size="md"
      onClose={onClose}
      title={title}
      footer={
        <>
          {publicPath ? (
            <ButtonLink to={publicPath} target="_blank" variant="secondary">
              Buka di situs
            </ButtonLink>
          ) : null}
          <Button onClick={onClose}>Tutup</Button>
        </>
      }
    >
      {image ? (
        <img
          src={sizedPhoto(image, 900)}
          alt=""
          className="mb-5 max-h-80 w-full rounded-photo bg-track object-cover"
        />
      ) : null}
      {rows.length > 0 ? (
        <dl className="text-[15px]">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="grid gap-x-4 gap-y-0.5 border-t border-line py-3 first:border-0 first:pt-0 sm:grid-cols-[9rem_1fr]"
            >
              <dt className="text-mute">{label}</dt>
              <dd className="font-medium break-words whitespace-pre-line">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {children}
    </Dialog>
  );
}
