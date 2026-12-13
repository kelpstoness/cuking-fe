import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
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

/**
 * Tabel digeser di dalam bingkainya sendiri, halaman tidak ikut melebar.
 * Bingkainya bisa difokus supaya pengguna keyboard juga bisa menggesernya
 * dengan tombol panah.
 */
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
      className="overflow-x-auto rounded-card border border-line bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
    >
      <table className="w-full border-collapse text-sm" style={{ minWidth }}>
        <thead className="bg-bone">
          <tr>
            {head.map((cell, index) => (
              <th
                key={index}
                scope="col"
                className="px-4 py-3 text-left text-[13px] font-semibold whitespace-nowrap text-mute first:pl-5 last:pr-5"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Tr({ selected, children }: { selected?: boolean; children: ReactNode }) {
  return <tr className={cn('border-t border-line', selected && 'bg-track')}>{children}</tr>;
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <td className={cn('px-4 py-3 align-middle first:pl-5 last:pr-5', className)}>{children}</td>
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
