import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHead } from '@/components/ui/PageHead';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { waLink } from '@/lib/format';

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

const linkClass = 'font-semibold text-green underline underline-offset-4 hover:decoration-2';

/** Kerangka bersama halaman Syarat dan Ketentuan serta Kebijakan Privasi. */
export function LegalLayout({
  title,
  description,
  effectiveDate,
  sections,
  related,
}: {
  title: string;
  description: string;
  effectiveDate: string;
  sections: LegalSection[];
  related: { to: string; label: string };
}) {
  return (
    <div className="wrap pt-10 pb-20 sm:pt-14 lg:pb-28">
      <PageHead title={title} description={description} />
      <p className="mt-4 text-sm text-mute">Berlaku sejak {effectiveDate}</p>

      <div className="mt-10 grid gap-x-14 gap-y-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="Daftar isi" className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-sm font-semibold text-ink">Daftar isi</p>
          <ol className="mt-2 space-y-0.5 text-sm">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex min-h-11 items-center gap-2 text-body underline-offset-4 hover:text-ink hover:underline lg:min-h-8"
                >
                  <span className="w-5 shrink-0 text-mute tabular-nums">{index + 1}.</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
          <Link
            to={related.to}
            className={`mt-4 inline-flex min-h-11 items-center text-sm ${linkClass}`}
          >
            {related.label}
          </Link>
        </nav>

        <div className="max-w-3xl">
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-judul`}
              className="scroll-mt-28 border-t border-line py-8 first:border-t-0 first:pt-0"
            >
              <h2 id={`${section.id}-judul`} className="text-2xl leading-snug text-ink">
                <span className="mr-2 text-mute tabular-nums">{index + 1}.</span>
                {section.title}
              </h2>
              <div className="legal-body mt-4 space-y-4 text-[15px] leading-relaxed text-body [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                {section.body}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Kontak pengelola dari pengaturan situs, supaya halaman legal ikut berubah kalau kontak diganti. */
export function LegalContact() {
  const { data: settings } = useSiteSettings();
  if (!settings) return <p>Kontak pengelola sedang dimuat.</p>;
  return (
    <ul>
      <li>
        WhatsApp:{' '}
        <a
          href={waLink(
            settings.whatsapp_number,
            'Halo Bilik Kucing, saya mau bertanya soal data saya.',
          )}
          target="_blank"
          rel="noreferrer"
          className={linkClass}
        >
          chat pengelola
        </a>
      </li>
      {settings.email_contact ? (
        <li>
          Email:{' '}
          <a href={`mailto:${settings.email_contact}`} className={linkClass}>
            {settings.email_contact}
          </a>
        </li>
      ) : null}
      {settings.address ? <li>Alamat: {settings.address}</li> : null}
    </ul>
  );
}

export function LegalLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={linkClass}>
      {children}
    </Link>
  );
}
