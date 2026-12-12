import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertIcon, CheckIcon } from '@/components/ui/icons';

type ToastTone = 'sukses' | 'gagal';

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastApi {
  show: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, tone: ToastTone = 'sukses') => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const value = useMemo(() => ({ show }), [show]);
  const hasFailure = items.some((item) => item.tone === 'gagal');

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div
          className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4"
          role={hasFailure ? 'alert' : 'status'}
          aria-live={hasFailure ? 'assertive' : 'polite'}
        >
          {items.map((item) => (
            <div
              key={item.id}
              className={
                item.tone === 'sukses'
                  ? 'pointer-events-auto flex max-w-md items-center gap-2 rounded-[var(--radius-card)] bg-ink px-4 py-3 text-sm font-semibold text-cream shadow-[0_10px_30px_-12px_rgba(21,13,13,0.6)]'
                  : 'pointer-events-auto flex max-w-md items-center gap-2 rounded-[var(--radius-card)] bg-clay-deep px-4 py-3 text-sm font-semibold text-cream shadow-[0_10px_30px_-12px_rgba(21,13,13,0.6)]'
              }
            >
              {item.tone === 'sukses' ? <CheckIcon size={16} /> : <AlertIcon size={16} />}
              {item.message}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast harus dipakai di dalam ToastProvider');
  return context;
}
