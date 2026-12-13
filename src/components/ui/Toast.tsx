import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircleIcon, WarningIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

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
              className={cn(
                'pointer-events-auto flex max-w-md animate-rise items-center gap-2.5 rounded-control px-4 py-3 text-[15px] font-medium text-white shadow-raised',
                item.tone === 'sukses' ? 'bg-green' : 'bg-brick',
              )}
            >
              {item.tone === 'sukses' ? <CheckCircleIcon size={20} /> : <WarningIcon size={20} />}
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
