import { Fragment, type ReactNode } from 'react';
import { looksLikeHtml, toParagraphs } from '@/lib/format';
import { cn } from '@/lib/cn';
import {
  DEFAULT_IMAGE_SIZE,
  IMAGE_SIZES,
  TEXT_ALIGN,
  pickClass,
  safeImageSrc,
} from '@/features/articles/articleSchema';

/** Hanya tag di daftar ini yang dibuat ulang sebagai elemen React; HTML sumber tidak dipasang mentah. */
const blockTags = {
  P: 'p',
  H2: 'h2',
  H3: 'h3',
  H4: 'h3',
  UL: 'ul',
  OL: 'ol',
  LI: 'li',
  BLOCKQUOTE: 'blockquote',
} as const;

const inlineTags = { STRONG: 'strong', B: 'strong', EM: 'em', I: 'em' } as const;

// Wadahnya alur blok (bukan grid) supaya gambar kecil bisa mengambang di samping teks.
// Margin atas heading menggantikan jarak tambahan yang dulu datang dari gap grid.
const classes: Record<string, string> = {
  h2: 'mt-9 text-3xl leading-tight text-ink',
  h3: 'mt-7 text-2xl leading-snug text-ink',
  ul: 'grid list-disc gap-2 pl-6',
  ol: 'grid list-decimal gap-2 pl-6',
  blockquote: 'border-l-4 border-tang pl-5 text-ink italic',
  strong: 'font-semibold text-ink',
};

const imageClasses: Record<(typeof IMAGE_SIZES)[number]['value'], string> = {
  'img-full': 'w-full',
  'img-wide': 'mx-auto w-full max-w-xl',
  // Di layar sempit semua gambar selebar kolom; mengambang hanya mulai 768 px.
  'img-small-left': 'w-full md:float-left md:mt-1.5 md:mr-6 md:mb-3 md:w-2/5',
  'img-small-right': 'w-full md:float-right md:mt-1.5 md:mb-3 md:ml-6 md:w-2/5',
};

const safeHref = (value: string | null) => {
  if (!value) return null;
  try {
    const url = new URL(value, window.location.origin);
    return url.protocol === 'https:' || url.protocol === 'http:' || url.protocol === 'mailto:'
      ? url.href
      : null;
  } catch {
    return null;
  }
};

const positiveInt = (value: string | null) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : undefined;
};

function renderImage(element: Element, key: string) {
  const src = safeImageSrc(element.getAttribute('src'));
  if (!src) return null;
  const size = pickClass(
    element.getAttribute('class'),
    IMAGE_SIZES.map((item) => item.value),
  );
  return (
    <img
      key={key}
      src={src}
      alt={element.getAttribute('alt') ?? ''}
      width={positiveInt(element.getAttribute('width'))}
      height={positiveInt(element.getAttribute('height'))}
      loading="lazy"
      decoding="async"
      className={cn('block h-auto rounded-photo', imageClasses[size ?? DEFAULT_IMAGE_SIZE])}
    />
  );
}

function renderNodes(nodes: NodeListOf<ChildNode>, keyPrefix: string): ReactNode[] {
  return Array.from(nodes).map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    if (node.nodeType === Node.TEXT_NODE) return node.textContent;
    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    const element = node as Element;

    if (element.tagName === 'IMG') return renderImage(element, key);
    if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'TEMPLATE'].includes(element.tagName)) return null;

    const children = renderNodes(element.childNodes, key);
    if (element.tagName === 'BR') return <br key={key} />;
    if (element.tagName === 'A') {
      const href = safeHref(element.getAttribute('href'));
      if (!href) return <Fragment key={key}>{children}</Fragment>;
      const external = new URL(href).origin !== window.location.origin;
      return (
        <a
          key={key}
          href={href}
          className="font-medium text-green underline underline-offset-4"
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {children}
        </a>
      );
    }
    const inline = inlineTags[element.tagName as keyof typeof inlineTags];
    if (inline) {
      const Tag = inline;
      return (
        <Tag key={key} className={classes[inline]}>
          {children}
        </Tag>
      );
    }
    const block = blockTags[element.tagName as keyof typeof blockTags];
    if (block) {
      const Tag = block;
      const align =
        block === 'p' || block === 'h2' || block === 'h3'
          ? pickClass(element.getAttribute('class'), TEXT_ALIGN)
          : null;
      return (
        <Tag key={key} className={cn(classes[block], align) || undefined}>
          {children}
        </Tag>
      );
    }
    // Tag lain (div, span, figure) dibuang, isinya tetap tampil.
    return <Fragment key={key}>{children}</Fragment>;
  });
}

/** Isi artikel. Pembungkusnya memberi jarak antarblok lewat `space-y-*` dan `flow-root`. */
export function ArticleBody({ content }: { content: string }) {
  if (!looksLikeHtml(content)) {
    return (
      <>
        {toParagraphs(content).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </>
    );
  }
  const doc = new DOMParser().parseFromString(content, 'text/html');
  return <>{renderNodes(doc.body.childNodes, 'a')}</>;
}
