import { Fragment, useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowClockwiseIcon,
  ChatCircleTextIcon,
  PaperPlaneRightIcon,
  WhatsappLogoIcon,
  XIcon,
} from '@phosphor-icons/react';
import { api, isMockMode } from '@/lib/api';
import { errorCode, withReportCode } from '@/lib/api/errorCodes';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { waLink } from '@/lib/format';
import { cn } from '@/lib/cn';
import { ApiError } from '@/types/api';
import type { ChatMessage } from '@/types/domain';

/**
 * Di mode data asli, panel baru tampil kalau VITE_CHATBOT_ENABLED=true, yaitu setelah
 * backend punya POST /chatbot/chat. Sebelum itu tidak ada tombol yang tidak berfungsi.
 */
const chatbotEnabled = isMockMode || import.meta.env.VITE_CHATBOT_ENABLED === 'true';

const MAX_LENGTH = 2000;
const SUGGESTIONS = ['Jam buka kapan?', 'Berapa harga kopinya?', 'Bagaimana cara adopsi?'];

type Failure = { message: string; retry: boolean };

function describeFailure(error: unknown): Failure {
  const code = errorCode(error);
  const status = error instanceof ApiError ? error.status : 0;
  if (code === 'CHATBOT_RATE_LIMITED' || status === 429) {
    return { message: 'Pesannya terlalu cepat. Tunggu sebentar, lalu kirim lagi.', retry: false };
  }
  if (code === 'CHATBOT_TIMEOUT' || status === 504) {
    return { message: 'Jawabannya terlalu lama. Coba kirim sekali lagi.', retry: true };
  }
  return {
    message: withReportCode('Chatbot sedang tidak bisa dihubungi.', error),
    retry: true,
  };
}

/** Alamat http(s) di jawaban dijadikan tautan. Teks lain tetap teks biasa. */
function AnswerText({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g);
  return (
    <>
      {parts.map((part, index) =>
        /^https?:\/\//.test(part) ? (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noreferrer noopener"
            className="break-all underline underline-offset-2"
          >
            {part.replace(/^https?:\/\//, '')}
          </a>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}

let nextId = 0;
const makeId = (prefix: string) => `${prefix}-${Date.now()}-${(nextId += 1)}`;

/**
 * Tombol tanya mengapung di kanan bawah halaman publik. Panelnya bukan dialog modal:
 * halaman di belakang tetap bisa dibaca dan diklik, Escape menutup panel, dan fokus
 * kembali ke tombol pembuka.
 */
/**
 * Tombol mengambang menutupi teks yang sedang dibaca. Selama pengunjung menggulir ke bawah
 * tombol disembunyikan, lalu muncul lagi saat menggulir ke atas atau berhenti sebentar.
 */
function useTuckedWhileScrolling() {
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let idle: number | undefined;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 4) setTucked(true);
      else if (y < last - 4) setTucked(false);
      last = y;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => setTucked(false), 900);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(idle);
    };
  }, []);

  // Di HP, tautan kontak footer ada di sudut yang sama dengan tombol ini. Selama footer
  // terlihat, tombol ikut bersembunyi.
  const [atFooter, setAtFooter] = useState(false);
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer || typeof IntersectionObserver === 'undefined') return;
    const small = window.matchMedia('(max-width: 47.99rem)');
    const observer = new IntersectionObserver(([entry]) =>
      setAtFooter(small.matches && entry.isIntersecting),
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  return tucked || atFooter;
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<(Failure & { question: string }) | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const { data: settings } = useSiteSettings();
  const tucked = useTuckedWhileScrolling();

  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      inputRef.current?.focus();
    } else if (wasOpen.current) {
      wasOpen.current = false;
      launcherRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, failure]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!chatbotEnabled) return null;

  const whatsapp = (question?: string) =>
    settings
      ? waLink(
          settings.whatsapp_number,
          question
            ? `Halo Bilik Kucing, saya mau tanya: ${question}`
            : 'Halo Bilik Kucing, saya mau tanya.',
        )
      : null;

  const ask = async (question: string, { echo = true } = {}) => {
    const text = question.trim().slice(0, MAX_LENGTH);
    if (!text || busy) return;
    if (echo) {
      setMessages((prev) => [
        ...prev,
        { id: makeId('u'), role: 'user', content: text, created_at: new Date().toISOString() },
      ]);
    }
    setValue('');
    setFailure(null);
    setBusy(true);
    try {
      const reply = await api.chat.ask(text);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('a'),
          role: 'assistant',
          content: reply.answer,
          status: reply.status,
          sources: reply.sources,
          created_at: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      setFailure({ ...describeFailure(error), question: text });
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void ask(value);
  };

  // Enter mengirim, Shift+Enter membuat baris baru.
  const onInputKey = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void ask(value);
    }
  };

  const lastQuestion = [...messages].reverse().find((message) => message.role === 'user');
  const remaining = MAX_LENGTH - value.length;

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="panel-tanya"
        className={cn(
          'fixed right-4 bottom-4 z-30 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-4 font-semibold text-ink shadow-raised transition-[background-color,translate,opacity] duration-200 hover:bg-primary-dark focus-visible:translate-y-0 focus-visible:opacity-100 motion-reduce:transition-none md:right-6 md:bottom-6',
          tucked && 'pointer-events-none translate-y-[150%] opacity-0',
          open && 'hidden',
        )}
      >
        <ChatCircleTextIcon size={22} weight="fill" aria-hidden />
        <span className="sr-only sm:not-sr-only">Tanya kafe</span>
      </button>

      {open ? (
        <section
          id="panel-tanya"
          role="dialog"
          aria-modal="false"
          aria-labelledby="judul-tanya"
          className="fixed inset-x-3 bottom-3 z-40 flex max-h-[min(80dvh,36rem)] origin-bottom-right animate-pop flex-col overflow-hidden rounded-card border border-line bg-white shadow-raised sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-96 md:right-6 md:bottom-6"
        >
          <header className="flex items-start gap-3 bg-primary py-3 pr-2 pl-5 text-ink">
            <div className="min-w-0 py-1">
              <h2 id="judul-tanya" className="text-lg leading-tight">
                Tanya kafe
              </h2>
              <p className="mt-0.5 text-[13px] text-body">
                Dijawab otomatis dari info Bilik Kucing
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup panel tanya"
              onClick={() => setOpen(false)}
              className="ml-auto grid size-11 shrink-0 place-items-center rounded-control hover:bg-primary-dark"
            >
              <XIcon size={18} aria-hidden />
            </button>
          </header>

          <div
            ref={listRef}
            role="log"
            aria-live="polite"
            aria-label="Percakapan"
            className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4"
          >
            <p className="w-fit max-w-[88%] rounded-control bg-track px-3.5 py-2.5 text-[15px] leading-relaxed text-ink">
              Halo, aku bisa bantu soal menu, jam buka, reservasi, dan adopsi. Mau tanya apa?
            </p>
            {messages.length === 0 ? (
              <ul aria-label="Contoh pertanyaan" className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <li key={suggestion}>
                    <button
                      type="button"
                      onClick={() => void ask(suggestion)}
                      disabled={busy}
                      className="min-h-11 rounded-full border border-line px-3.5 text-sm text-ink hover:border-green hover:text-green sm:min-h-9"
                    >
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {messages.map((message, index) =>
              message.role === 'user' ? (
                <p
                  key={message.id}
                  className="ml-auto w-fit max-w-[88%] rounded-control bg-primary px-3.5 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-line text-ink"
                >
                  {message.content}
                </p>
              ) : (
                <div key={message.id} className="max-w-[88%] space-y-2">
                  <p className="w-fit rounded-control bg-track px-3.5 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-line text-ink">
                    <AnswerText text={message.content} />
                  </p>
                  {message.sources && message.sources.length > 0 ? (
                    <div className="text-[13px] text-mute">
                      <p>Sumber:</p>
                      <ul className="mt-1 space-y-1">
                        {message.sources.map((source) => (
                          <li key={`${source.id}-${source.title}`}>
                            {source.url ? (
                              <Link
                                to={source.url}
                                onClick={() => setOpen(false)}
                                className="font-semibold text-green underline underline-offset-2"
                              >
                                {source.title}
                              </Link>
                            ) : (
                              source.title
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {message.status === 'no_context' && whatsapp() ? (
                    <a
                      href={whatsapp(messages[index - 1]?.content) ?? undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-green underline underline-offset-4 sm:min-h-9"
                    >
                      <WhatsappLogoIcon size={18} aria-hidden />
                      Tanyakan ke pengelola di WhatsApp
                    </a>
                  ) : null}
                </div>
              ),
            )}

            {busy ? (
              <p className="flex items-center gap-1.5 text-sm text-mute">
                <span className="sr-only">Mencari jawaban</span>
                <span aria-hidden className="flex gap-1">
                  <span className="size-1.5 animate-pulse rounded-full bg-mute" />
                  <span className="size-1.5 animate-pulse rounded-full bg-mute [animation-delay:150ms]" />
                  <span className="size-1.5 animate-pulse rounded-full bg-mute [animation-delay:300ms]" />
                </span>
              </p>
            ) : null}

            {failure ? (
              <div role="alert" className="space-y-2 text-sm">
                <p className="font-semibold text-brick">{failure.message}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {failure.retry ? (
                    <button
                      type="button"
                      onClick={() => void ask(failure.question, { echo: false })}
                      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline underline-offset-4 sm:min-h-9"
                    >
                      <ArrowClockwiseIcon size={16} aria-hidden />
                      Coba lagi
                    </button>
                  ) : null}
                  {whatsapp() ? (
                    <a
                      href={whatsapp(failure.question) ?? undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-green underline underline-offset-4 sm:min-h-9"
                    >
                      <WhatsappLogoIcon size={16} aria-hidden />
                      Tanya lewat WhatsApp
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          <form onSubmit={submit} className="border-t border-line p-3">
            <label htmlFor="chat-input" className="sr-only">
              Tulis pertanyaan
            </label>
            <div className="flex items-end gap-2">
              <textarea
                id="chat-input"
                ref={inputRef}
                rows={1}
                value={value}
                maxLength={MAX_LENGTH}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={onInputKey}
                placeholder={lastQuestion ? 'Tanya lagi' : 'Tulis pertanyaanmu'}
                aria-describedby={remaining < 200 ? 'chat-sisa' : undefined}
                className="max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-control border border-field bg-white px-3.5 py-2.5 text-base leading-snug field-sizing-content placeholder:text-mute focus:border-green focus:ring-1 focus:ring-green focus:outline-none sm:text-[15px]"
              />
              <button
                type="submit"
                aria-label="Kirim pertanyaan"
                disabled={busy || value.trim().length === 0}
                className="grid size-11 shrink-0 place-items-center rounded-control bg-primary text-ink hover:bg-primary-dark disabled:bg-track disabled:text-mute"
              >
                <PaperPlaneRightIcon size={20} weight="fill" aria-hidden />
              </button>
            </div>
            {remaining < 200 ? (
              <p id="chat-sisa" className="mt-1.5 text-xs text-mute">
                Sisa {remaining} karakter
              </p>
            ) : null}
            <p className="mt-2 text-xs leading-relaxed text-mute">
              Jawaban bisa keliru. Untuk hal penting, pastikan ke pengelola.
            </p>
          </form>
        </section>
      ) : null}
    </>
  );
}
