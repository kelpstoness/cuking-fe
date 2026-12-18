import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { EditorContent, Extension, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import {
  ArrowClockwiseIcon,
  ArrowCounterClockwiseIcon,
  ImageSquareIcon,
  LinkBreakIcon,
  LinkSimpleIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  QuotesIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextBIcon,
  TextItalicIcon,
} from '@phosphor-icons/react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { FormError, Input } from '@/components/ui/Field';
import { cn } from '@/lib/cn';
import {
  DEFAULT_IMAGE_SIZE,
  IMAGE_SIZES,
  TEXT_ALIGN,
  fittedSize,
  pickClass,
  safeImageSrc,
  type ImageSize,
  type TextAlign,
} from '@/features/articles/articleSchema';

const MOCK = ((import.meta.env.VITE_API_MODE as string | undefined) ?? 'mock') !== 'live';
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

/** Rata teks disimpan sebagai class (text-center, text-right), bukan inline style. */
const AlignClass = Extension.create({
  name: 'alignClass',
  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading'],
        attributes: {
          align: {
            default: null,
            parseHTML: (element) => pickClass(element.getAttribute('class'), TEXT_ALIGN),
            renderHTML: (attributes) =>
              attributes.align ? { class: attributes.align as string } : {},
          },
        },
      },
    ];
  },
});

/** Gambar hanya dari Cloudinary; gambar tempelan dari situs lain dibuang saat ditempel. */
const ArticleImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      size: {
        default: DEFAULT_IMAGE_SIZE,
        parseHTML: (element) =>
          pickClass(
            element.getAttribute('class'),
            IMAGE_SIZES.map((item) => item.value),
          ) ?? DEFAULT_IMAGE_SIZE,
        renderHTML: (attributes) => ({ class: attributes.size as string }),
      },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'img[src]',
        getAttrs: (element) => (safeImageSrc(element.getAttribute('src')) ? null : false),
      },
    ];
  },
}).configure({ inline: false, allowBase64: MOCK });

export interface LinkSuggestion {
  path: string;
  label: string;
}

interface RichTextEditorProps {
  /** Dibaca sekali saat editor dibuat. Ganti `key` untuk memuat isi lain. */
  initialHtml: string;
  onChange: (html: string) => void;
  uploadImage: (file: File) => Promise<{ url: string }>;
  linkSuggestions?: LinkSuggestion[];
  labelId: string;
}

function ToolButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      disabled={disabled}
      // Tombol toolbar tidak mengambil fokus dari editor saat diklik dengan mouse.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        'grid size-11 place-items-center rounded-control text-ink transition-colors sm:size-9',
        'hover:bg-track disabled:text-mute disabled:hover:bg-transparent',
        active && 'bg-mint text-green-dark hover:bg-mint',
      )}
    >
      {children}
    </button>
  );
}

const Divider = () => <span aria-hidden className="mx-1 hidden h-6 w-px bg-line sm:block" />;

function readImageSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Gambar tidak bisa dibaca.'));
    };
    img.src = url;
  });
}

function normalizeHref(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (/^mailto:/i.test(trimmed)) return trimmed;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

function LinkDialog({
  editor,
  open,
  onClose,
  suggestions,
}: {
  editor: Editor;
  open: boolean;
  onClose: () => void;
  suggestions: LinkSuggestion[];
}) {
  const [href, setHref] = useState('');
  const [error, setError] = useState<string | null>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    setHref((editor.getAttributes('link').href as string | undefined) ?? '');
    setError(null);
  }, [open, editor]);

  const apply = () => {
    const value = normalizeHref(href);
    if (!value) {
      setError('Isi alamat yang dimulai dengan /, https://, atau mailto:.');
      return;
    }
    const chain = editor.chain().focus().extendMarkRange('link');
    if (editor.state.selection.empty && !editor.isActive('link')) {
      // Tidak ada teks terpilih: alamatnya sendiri dipakai sebagai teks tautan.
      chain.insertContent({
        type: 'text',
        text: value,
        marks: [{ type: 'link', attrs: { href: value } }],
      });
    } else {
      chain.setLink({ href: value });
    }
    chain.run();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Tautan"
      description="Pilih halaman di situs ini dari daftar, atau tempel alamat situs lain."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={apply}>Pasang tautan</Button>
        </>
      }
    >
      <Input
        label="Alamat"
        value={href}
        list={listId}
        placeholder="/kucing/petsy-bk001 atau https://..."
        onChange={(event) => setHref(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            apply();
          }
        }}
        error={error ?? undefined}
      />
      <datalist id={listId}>
        {suggestions.map((item) => (
          <option key={item.path} value={item.path}>
            {item.label}
          </option>
        ))}
      </datalist>
    </Dialog>
  );
}

function AltDialog({
  open,
  initial,
  title,
  confirmLabel,
  busy,
  error,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  initial: string;
  title: string;
  confirmLabel: string;
  busy?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: (alt: string) => void;
}) {
  const [alt, setAlt] = useState(initial);
  const [localError, setLocalError] = useState<string | null>(null);
  useEffect(() => {
    if (open) {
      setAlt(initial);
      setLocalError(null);
    }
  }, [open, initial]);

  const submit = () => {
    if (alt.trim().length < 3) {
      setLocalError('Tulis apa yang terlihat di gambar, minimal 3 karakter.');
      return;
    }
    onConfirm(alt.trim());
  };

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      description="Teks alt dibacakan pembaca layar dan dibaca Google. Tulis apa yang terlihat, misalnya: Petsy tidur di rak buku kafe."
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            Batal
          </Button>
          <Button onClick={submit} busy={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <Input
        label="Teks alt"
        value={alt}
        maxLength={150}
        onChange={(event) => setAlt(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            submit();
          }
        }}
        error={localError ?? undefined}
      />
      <FormError>{error ?? null}</FormError>
    </Dialog>
  );
}

export function RichTextEditor({
  initialHtml,
  onChange,
  uploadImage,
  linkSuggestions = [],
  labelId,
}: RichTextEditorProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [pending, setPending] = useState<{ file: File; width: number; height: number } | null>(
    null,
  );
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [altEditOpen, setAltEditOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        code: false,
        horizontalRule: false,
        strike: false,
        underline: false,
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: 'https',
          protocols: ['http', 'https', 'mailto'],
          // rel dan target diatur halaman publik sesuai tujuan tautan.
          HTMLAttributes: { rel: null, target: null },
        },
      }),
      AlignClass,
      ArticleImage,
      CharacterCount,
      Placeholder.configure({ placeholder: 'Mulai menulis. Pakai H2 untuk tiap bagian.' }),
    ],
    content: initialHtml,
    editorProps: {
      attributes: {
        'aria-labelledby': labelId,
        'aria-multiline': 'true',
        role: 'textbox',
        class: 'article-editor min-h-96 px-4 py-4 focus:outline-none sm:px-5',
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive('heading', { level: 2 })
        ? 'h2'
        : e.isActive('heading', { level: 3 })
          ? 'h3'
          : 'p',
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      bullet: e.isActive('bulletList'),
      ordered: e.isActive('orderedList'),
      quote: e.isActive('blockquote'),
      link: e.isActive('link'),
      image: e.isActive('image'),
      imageSize: (e.getAttributes('image').size as ImageSize | undefined) ?? DEFAULT_IMAGE_SIZE,
      imageAlt: (e.getAttributes('image').alt as string | undefined) ?? '',
      align:
        (e.getAttributes(e.isActive('heading') ? 'heading' : 'paragraph').align as
          TextAlign | null | undefined) ?? null,
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  if (!editor || !state) return null;

  const setAlign = (align: TextAlign | null) => {
    const type = editor.isActive('heading') ? 'heading' : 'paragraph';
    editor.chain().focus().updateAttributes(type, { align }).run();
  };

  const setBlock = (value: string) => {
    const chain = editor.chain().focus();
    if (value === 'p') chain.setParagraph().run();
    else chain.setHeading({ level: value === 'h2' ? 2 : 3 }).run();
  };

  const pickFile = async (file: File | undefined) => {
    setImageError(null);
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setImageError('Pakai gambar JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError('Ukuran gambar maksimal 3 MB.');
      return;
    }
    try {
      const size = await readImageSize(file);
      setPending({ file, ...fittedSize(size.width, size.height) });
    } catch {
      setImageError('Gambar tidak bisa dibaca. Coba simpan ulang sebagai JPG.');
    }
  };

  const insertImage = async (alt: string) => {
    if (!pending) return;
    setUploading(true);
    setImageError(null);
    try {
      const { url } = await uploadImage(pending.file);
      editor
        .chain()
        .focus()
        .setImage({ src: url, alt, width: pending.width, height: pending.height })
        .updateAttributes('image', { size: DEFAULT_IMAGE_SIZE })
        .run();
      setPending(null);
    } catch {
      setImageError('Gambar gagal diunggah. Periksa koneksi lalu coba lagi.');
    } finally {
      setUploading(false);
    }
  };

  const words = (editor.storage.characterCount as { words: () => number }).words();

  return (
    // Tanpa overflow-hidden: pembungkus yang memotong isinya mematikan sticky di toolbar.
    <div className="rounded-control border border-field focus-within:border-green focus-within:ring-1 focus-within:ring-green">
      <div
        role="toolbar"
        aria-label="Format isi artikel"
        // top-16 di bawah header admin HP. Satu baris yang bisa digeser, supaya tombol
        // terakhir tidak turun sendirian ke baris kedua. contain:inline-size membuat lebar
        // tombol tidak ikut dihitung ke lebar halaman; tanpa itu grid induk melebar dan
        // halaman bisa digeser ke samping (uji FE-19 dan FE-28).
        className="sticky top-16 z-10 flex items-center gap-0.5 overflow-x-auto rounded-t-control border-b border-line bg-bone px-1.5 py-1.5 [contain:inline-size] lg:top-0"
      >
        <label className="sr-only" htmlFor={`${labelId}-block`}>
          Jenis blok
        </label>
        <select
          id={`${labelId}-block`}
          value={state.block}
          onChange={(event) => setBlock(event.target.value)}
          className="mr-1 min-h-11 rounded-control border border-line bg-white px-2 text-sm text-ink sm:min-h-9"
        >
          <option value="p">Paragraf</option>
          <option value="h2">Subjudul H2</option>
          <option value="h3">Subjudul H3</option>
        </select>
        <ToolButton
          label="Tebal"
          active={state.bold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <TextBIcon size={18} weight="bold" aria-hidden />
        </ToolButton>
        <ToolButton
          label="Miring"
          active={state.italic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <TextItalicIcon size={18} aria-hidden />
        </ToolButton>
        <Divider />
        <ToolButton
          label="Daftar berpoin"
          active={state.bullet}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <ListBulletsIcon size={18} aria-hidden />
        </ToolButton>
        <ToolButton
          label="Daftar bernomor"
          active={state.ordered}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListNumbersIcon size={18} aria-hidden />
        </ToolButton>
        <ToolButton
          label="Kutipan"
          active={state.quote}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <QuotesIcon size={18} aria-hidden />
        </ToolButton>
        <Divider />
        <ToolButton label="Rata kiri" active={state.align === null} onClick={() => setAlign(null)}>
          <TextAlignLeftIcon size={18} aria-hidden />
        </ToolButton>
        <ToolButton
          label="Rata tengah"
          active={state.align === 'text-center'}
          onClick={() => setAlign('text-center')}
        >
          <TextAlignCenterIcon size={18} aria-hidden />
        </ToolButton>
        <ToolButton
          label="Rata kanan"
          active={state.align === 'text-right'}
          onClick={() => setAlign('text-right')}
        >
          <TextAlignRightIcon size={18} aria-hidden />
        </ToolButton>
        <Divider />
        <ToolButton label="Pasang tautan" active={state.link} onClick={() => setLinkOpen(true)}>
          <LinkSimpleIcon size={18} aria-hidden />
        </ToolButton>
        {state.link ? (
          <ToolButton
            label="Lepas tautan"
            onClick={() => editor.chain().focus().extendMarkRange('link').unsetLink().run()}
          >
            <LinkBreakIcon size={18} aria-hidden />
          </ToolButton>
        ) : null}
        <ToolButton label="Sisipkan gambar" onClick={() => fileRef.current?.click()}>
          <ImageSquareIcon size={18} aria-hidden />
        </ToolButton>
        <Divider />
        <ToolButton
          label="Batalkan"
          disabled={!state.canUndo}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <ArrowCounterClockwiseIcon size={18} aria-hidden />
        </ToolButton>
        <ToolButton
          label="Ulangi"
          disabled={!state.canRedo}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <ArrowClockwiseIcon size={18} aria-hidden />
        </ToolButton>

        {state.image ? (
          <div className="flex w-full flex-wrap items-center gap-2 border-t border-line pt-1.5 sm:w-auto sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2">
            <label className="sr-only" htmlFor={`${labelId}-img-size`}>
              Ukuran gambar
            </label>
            <select
              id={`${labelId}-img-size`}
              value={state.imageSize}
              onChange={(event) =>
                editor.chain().focus().updateAttributes('image', { size: event.target.value }).run()
              }
              className="min-h-11 rounded-control border border-line bg-white px-2 text-sm text-ink sm:min-h-9"
            >
              {IMAGE_SIZES.map((item) => (
                <option key={item.value} value={item.value}>
                  Gambar: {item.label}
                </option>
              ))}
            </select>
            <Button size="sm" variant="secondary" onClick={() => setAltEditOpen(true)}>
              Teks alt
            </Button>
          </div>
        ) : null}

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(event) => {
            void pickFile(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </div>

      {imageError && !pending ? (
        <p role="alert" className="border-b border-line bg-white px-4 py-2 text-[13px] text-brick">
          {imageError}
        </p>
      ) : null}

      <EditorContent editor={editor} className="bg-white" />

      <p
        className="rounded-b-control border-t border-line bg-bone px-4 py-2 text-[13px] text-mute"
        aria-live="polite"
      >
        {words} kata
      </p>

      <LinkDialog
        editor={editor}
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        suggestions={linkSuggestions}
      />
      <AltDialog
        open={Boolean(pending)}
        initial=""
        title="Sisipkan gambar"
        confirmLabel="Unggah dan sisipkan"
        busy={uploading}
        error={pending ? imageError : null}
        onCancel={() => {
          if (!uploading) setPending(null);
        }}
        onConfirm={(alt) => void insertImage(alt)}
      />
      <AltDialog
        open={altEditOpen}
        initial={state.imageAlt}
        title="Teks alt gambar"
        confirmLabel="Simpan"
        onCancel={() => setAltEditOpen(false)}
        onConfirm={(alt) => {
          editor.chain().focus().updateAttributes('image', { alt }).run();
          setAltEditOpen(false);
        }}
      />
    </div>
  );
}
