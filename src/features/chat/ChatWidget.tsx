import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { CloseIcon } from '@/components/ui/icons';
import { waLink } from '@/lib/format';
import type { ChatMessage } from '@/types/domain';

const starter: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Halo, aku bisa bantu info menu, jam buka, alamat, reservasi, dan cara adopsi. Mau tanya apa?',
  created_at: new Date().toISOString(),
};

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([starter]);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { data: settings } = useSiteSettings();

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Tombol Tanya di header membuka panel yang sama.
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('cuking:buka-tanya', onOpen);
    return () => window.removeEventListener('cuking:buka-tanya', onOpen);
  }, []);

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
        { id: `a-${Date.now()}`, role: 'assistant', content: answer, created_at: new Date().toISOString() },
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
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="panel-tanya"
        aria-label={open ? 'Tutup panel tanya' : 'Buka panel tanya Bilik Kucing'}
        className="fixed bottom-4 right-3 z-40 inline-flex size-14 items-center md:hidden justify-center gap-2 rounded-[10px] bg-brown text-sm font-bold text-cream shadow-[0_10px_22px_-14px_rgba(21,13,13,0.55)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#3d211f] sm:right-6 sm:size-auto sm:min-h-12 sm:px-4"
      >
        {open ? (
          <CloseIcon size={18} />
        ) : (
          <img src="/illustrations/bubble.webp" alt="" aria-hidden="true" className="size-7 sm:size-6" />
        )}
        <span className="hidden sm:inline">{open ? 'Tutup' : 'Tanya'}</span>
      </button>

      {open ? (
        <div
          id="panel-tanya"
          role="dialog"
          aria-label="Tanya Bilik Kucing"
          className="fixed bottom-20 right-3 z-40 flex max-h-[70dvh] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-[var(--radius-card)] border border-brown/20 bg-paper shadow-[0_20px_45px_-20px_rgba(21,13,13,0.5)] sm:right-6 md:bottom-6 md:max-w-[21rem]"
        >
          <div className="flex items-center gap-3 border-b border-brown/15 bg-tosca-soft px-4 py-3">
            <img src="/illustrations/cat-face.webp" alt="" aria-hidden="true" className="w-9" />
            <div>
              <p className="font-bold text-brown">Tanya Bilik Kucing</p>
              <p className="text-xs text-brown-muted">Jawabannya dari menu, jadwal, dan info adopsi.</p>
            </div>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={
                  message.role === 'user'
                    ? 'ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-brown px-3.5 py-2.5 text-sm text-cream'
                    : 'mr-auto max-w-[90%] rounded-2xl rounded-bl-sm bg-sand px-3.5 py-2.5 text-sm text-brown'
                }
              >
                {message.content}
              </div>
            ))}
            {busy ? <p className="text-xs text-brown-muted">Menyusun jawaban dari data kafe</p> : null}
            {error ? (
              <p role="alert" className="text-xs font-semibold text-clay-deep">
                {error}
              </p>
            ) : null}
          </div>

          <form onSubmit={send} className="border-t border-brown/15 p-3">
            <label htmlFor="chat-input" className="sr-only">
              Tulis pertanyaan
            </label>
            <div className="flex gap-2">
              <input
                id="chat-input"
                ref={inputRef}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Contoh: buka jam berapa?"
                className="min-h-11 flex-1 rounded-[var(--radius-field)] border border-brown/25 bg-cream px-3 text-sm"
              />
              <button
                type="submit"
                disabled={busy || value.trim().length === 0}
                className="min-h-11 rounded-[var(--radius-field)] bg-brown px-4 text-sm font-bold text-cream disabled:opacity-50"
              >
                Kirim
              </button>
            </div>
            {settings ? (
              <a
                href={waLink(settings.whatsapp_number, 'Halo Bilik Kucing, saya mau tanya sesuatu.')}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block text-xs text-brown-muted underline decoration-brown/30 underline-offset-4 hover:text-brown"
              >
                Kalau perlu jawaban dari pengelola, chat WhatsApp
              </a>
            ) : null}
          </form>
        </div>
      ) : null}
    </>
  );
}
