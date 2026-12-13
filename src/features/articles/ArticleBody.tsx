import { Fragment, type ReactNode } from 'react';
import { looksLikeHtml, toParagraphs } from '@/lib/format';

/**
 * Isi artikel di cuking-be bisa berupa HTML (dari editor atau impor) atau teks
 * biasa (ditulis di panel admin). HTML tidak dipasang dengan innerHTML: pohonnya
 * dibaca lalu hanya tag di daftar ini yang dibuat ulang sebagai elemen React,
 * jadi skrip, atribut event, dan style dari sumber luar tidak ikut tampil.
 */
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

const classes: Record<string, string> = {
  h2: 'mt-4 text-3xl leading-tight text-ink',
  h3: 'mt-2 text-2xl leading-snug text-ink',
  ul: 'grid list-disc gap-2 pl-6',
  ol: 'grid list-decimal gap-2 pl-6',
  blockquote: 'border-l-4 border-tang pl-5 text-ink italic',
  strong: 'font-semibold text-ink',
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

function renderNodes(nodes: NodeListOf<ChildNode>, keyPrefix: string): ReactNode[] {
  return Array.from(nodes).map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    if (node.nodeType === Node.TEXT_NODE) return node.textContent;
    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    const element = node as Element;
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
      return (
        <Tag key={key} className={classes[block]}>
          {children}
        </Tag>
      );
    }
    // Tag lain (div, span, section) dibuang, isinya tetap tampil.
    if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'TEMPLATE'].includes(element.tagName)) return null;
    return <Fragment key={key}>{children}</Fragment>;
  });
}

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
