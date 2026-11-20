import type { ReactNode } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';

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
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl text-brown sm:text-4xl">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-brown-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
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
      description={description}
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Batal
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Menghapus' : 'Hapus'}
          </Button>
        </>
      }
    >
      <p className="text-sm text-brown-muted">Tindakan ini tidak bisa dibatalkan.</p>
    </Dialog>
  );
}

export function Th({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={`whitespace-nowrap border-b border-brown/15 px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-brown-muted ${className ?? ''}`}
    >
      {children}
    </th>
  );
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={`border-b border-brown/10 px-3 py-3 align-middle text-sm text-brown ${className ?? ''}`}>{children}</td>;
}
