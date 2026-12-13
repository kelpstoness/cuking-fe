import { useEffect, useRef, useState } from 'react';
import { api, isMockMode } from '@/lib/api';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { ChatCircleTextIcon, XIcon } from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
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

  // cuking-be belum punya endpoint chat, jadi panel ini hanya ada di mode contoh.
  // Versi live memakai tautan WhatsApp yang sudah ada di header dan footer.
  if (!isMockMode) return null;

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="panel-tanya"
        aria-label="Tanya kafe"
        className={cn(
          // Bulat dan kecil supaya tidak menutup teks atau tombol di pojok kanan bawah.
          // Labelnya baru terbuka saat diarahkan atau difokus.
          'group fixed right-4 bottom-4 z-30 inline-flex size-12 items-center justify-center gap-2 rounded-full border border-line bg-white text-[15px] font-semibold text-ink shadow-raised transition-[width,background-color] duration-300 ease-out hover:w-36 hover:bg-track focus-visible:w-36 md:right-6 md:bottom-6',
          open && 'hidden',
        )}
      >
        <ChatCircleTextIcon size={22} weight="fill" className="shrink-0 text-green" aria-hidden />
        <span className="hidden whitespace-nowrap group-hover:inline group-focus-visible:inline">
          Tanya kafe
        </span>
      </button>

      {open ? (
        <div
          id="panel-tanya"
          role="dialog"
          aria-label="Tanya Bilik Kucing"
          className="fixed right-4 bottom-4 z-40 flex max-h-[min(76dvh,34rem)] w-[calc(100vw-2rem)] max-w-sm flex origin-bottom-right animate-pop flex-col overflow-hidden rounded-card border border-line bg-white shadow-raised md:right-6 md:bottom-6"
        >
          <div className="flex items-start gap-3 bg-green py-3 pr-2 pl-5 text-white">
            <div className="min-w-0 py-1">
              <p className="font-display text-lg font-extrabold">Tanya kafe</p>
              <p className="text-[13px] text-mint">Menu, jam buka, reservasi, dan adopsi</p>
            </div>
            <button
              type="button"
              aria-label="Tutup panel tanya"
              onClick={() => setOpen(false)}
              className="ml-auto grid size-11 shrink-0 place-items-center rounded-lg hover:bg-green-dark"
            >
              <XIcon size={18} />
            </button>
          </div>

          <div
            ref={listRef}
            role="log"
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto p-4"
          >
            {messages.map((message) => (
              <p
                key={message.id}
                className={cn(
                  'w-fit max-w-[88%] animate-rise rounded-control px-3.5 py-2.5 text-[15px] leading-relaxed',
                  message.role === 'user' ? 'ml-auto bg-green text-white' : 'bg-track text-ink',
                )}
              >
                {message.content}
              </p>
            ))}
            {busy ? <p className="text-sm text-mute">Mencari jawaban</p> : null}
            {error ? (
              <p role="alert" className="text-sm font-semibold text-brick">
                {error}
              </p>
            ) : null}
          </div>

          <form onSubmit={send} className="border-t border-line p-4">
            <label htmlFor="chat-input" className="sr-only">
              Tulis pertanyaan
            </label>
            <div className="flex gap-2">
              <input
                id="chat-input"
                ref={inputRef}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Buka jam berapa?"
                className="min-h-11 min-w-0 flex-1 rounded-control border border-field bg-white px-3.5 text-base placeholder:text-mute focus:border-green focus:ring-1 focus:ring-green focus:outline-none sm:text-[15px]"
              />
              <Button type="submit" disabled={busy || value.trim().length === 0}>
                Kirim
              </Button>
            </div>
            {settings ? (
              <a
                href={waLink(
                  settings.whatsapp_number,
                  'Halo Bilik Kucing, saya mau tanya sesuatu.',
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-[13px] text-body underline underline-offset-4 hover:text-ink"
              >
                Tanya pengelola lewat WhatsApp
              </a>
            ) : null}
          </form>
        </div>
      ) : null}
    </>
  );
}
