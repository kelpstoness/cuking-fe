import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { CloseIcon } from '@/components/ui/icons';
import { waLink } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { ChatMessage } from '@/types/domain';

const starter: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Halo, aku bisa bantu info menu, jam buka, alamat, reservasi, dan cara adopsi. Mau tanya apa?',
  created_at: new Date().toISOString(),
};

/**
 * Tombol tanya mengapung di kanan bawah dan menjadi satu-satunya jalan membuka
 * panel. Saat panel terbuka, tombolnya diganti panel di posisi yang sama,
 * supaya tidak ada dua tombol tutup yang membingungkan.
 */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([starter]);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const { data: settings } = useSiteSettings();

  const pernahBuka = useRef(false);

  // Fokus pindah ke kolom tanya saat panel terbuka, dan kembali ke tombol
  // pengapung saat panel ditutup, termasuk lewat Escape.
  useEffect(() => {
    if (open) {
      pernahBuka.current = true;
      inputRef.current?.focus();
      return;
    }
    if (pernahBuka.current) {
      pernahBuka.current = false;
      launcherRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    const text = value.trim();
    if (!text || busy) return;
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setValue('');
    setBusy(true);
    setError(null);
    try {
      const { answer } = await api.chat.ask(text, messages);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: answer,
          created_at: new Date().toISOString(),
        },
      ]);
    } catch {
      setError('Asisten belum bisa menjawab. Coba lagi atau hubungi WhatsApp kafe.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="panel-tanya"
        aria-label={open ? 'Tutup panel tanya' : 'Tanya kafe, buka panel tanya Bilik Kucing'}
        className={cn(
          'fixed bottom-4 right-4 z-40 inline-flex min-h-14 items-center justify-center gap-2 rounded-[var(--radius-field)] bg-tosca-deep px-4 text-sm font-semibold text-cream shadow-[0_14px_30px_-16px_rgba(21,13,13,0.45)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#1c443b] active:translate-y-0 md:bottom-6 md:right-8 md:min-h-12',
          open && 'hidden',
        )}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 5h16v11H9l-5 4V5z" />
        </svg>
        <span>Tanya kafe</span>
      </button>

      {open ? (
        <div
          id="panel-tanya"
          role="dialog"
          aria-label="Tanya Bilik Kucing"
          className="fixed bottom-4 right-4 z-40 flex max-h-[min(76dvh,34rem)] w-[calc(100vw-2rem)] max-w-[22rem] flex-col overflow-hidden rounded-[var(--radius-card)] bg-paper shadow-[0_28px_60px_-28px_rgba(21,13,13,0.5)] md:bottom-6 md:right-8"
        >
          <div className="flex items-start gap-3 bg-page px-4 py-3">
            <div className="min-w-0">
              <p className="font-bold text-ink">Tanya Bilik Kucing</p>
              <p className="mt-0.5 text-xs text-ink-muted">
                Jawaban soal menu, jadwal, dan adopsi.
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup panel tanya"
              onClick={() => setOpen(false)}
              className="ml-auto grid size-9 shrink-0 place-items-center rounded-[2px] text-ink-muted transition-colors hover:bg-paper hover:text-ink"
            >
              <CloseIcon size={16} />
            </button>
          </div>

          <div
            ref={listRef}
            role="log"
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={
                  message.role === 'user'
                    ? 'ml-auto max-w-[85%] rounded-[2px] rounded-br-none bg-ink px-3.5 py-2.5 text-sm text-cream'
                    : 'mr-auto max-w-[90%] rounded-[2px] rounded-bl-none bg-page px-3.5 py-2.5 text-sm text-ink'
                }
              >
                {message.content}
              </div>
            ))}
            {busy ? (
              <p className="text-xs text-ink-muted">Menyusun jawaban dari data kafe</p>
            ) : null}
            {error ? (
              <p role="alert" className="text-xs font-semibold text-clay-deep">
                {error}
              </p>
            ) : null}
          </div>

          <form onSubmit={send} className="bg-page px-4 pb-4 pt-3">
            <label htmlFor="chat-input" className="sr-only">
              Tulis pertanyaan
            </label>
            <div className="flex items-center gap-2">
              <input
                id="chat-input"
                ref={inputRef}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Contoh: buka jam berapa?"
                className="min-h-11 flex-1 rounded-[var(--radius-field)] border border-ink/20 bg-paper px-3 text-sm"
              />
              <button
                type="submit"
                disabled={busy || value.trim().length === 0}
                className="min-h-11 shrink-0 rounded-[var(--radius-field)] bg-ink px-4 text-sm font-bold text-cream disabled:opacity-50"
              >
                Kirim
              </button>
            </div>
            {settings ? (
              <a
                href={waLink(
                  settings.whatsapp_number,
                  'Halo Bilik Kucing, saya mau tanya sesuatu.',
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
              >
                Perlu jawaban dari pengelola? Chat WhatsApp
              </a>
            ) : null}
          </form>
        </div>
      ) : null}
    </>
  );
}
