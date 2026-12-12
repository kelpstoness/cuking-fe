import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { ChapterHead, PageHead } from '@/components/ui/Editorial';
import { ClockIcon, InstagramIcon, StarIcon, WhatsAppIcon } from '@/components/ui/icons';
import { waLink } from '@/lib/format';
import { usePageMeta } from '@/lib/usePageMeta';
import { adoptionSteps } from '@/lib/adoptionSteps';

export function AboutPage() {
  usePageMeta(
    'Tentang Bilik Kucing, cat cafe di Beji, Depok',
    'Cerita Bilik Kucing, asal kucing rescue di sini, batasan layanan, dan cara menghubungi pengelola.',
  );

  const settings = useSiteSettings();
  const toast = useToast();
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const shelter = useQuery({
    queryKey: ['shelter'],
    queryFn: async () => {
      const cats = await api.cats.list({ status: 'Tersedia', per_page: 1 });
      return cats.items[0]?.shelter ?? null;
    },
  });

  const sendFeedback = async (event: React.FormEvent) => {
    event.preventDefault();
    if (rating === 0) {
      toast.show('Pilih bintang dulu, ya.', 'gagal');
      return;
    }
    setSending(true);
    try {
      await api.feedback.create({ customer_name: name, rating, comment });
      setSent(true);
      setRating(0);
      setComment('');
      setName('');
      toast.show('Terima kasih, ulasanmu masuk.');
    } catch {
      toast.show('Ulasan gagal dikirim.', 'gagal');
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div className="wrap py-10 sm:py-14">
        <PageHead
          label="Tentang"
          title="Bilik Kucing"
          description="Cat cafe dan rumah singgah untuk kucing rescue di Kukusan, Beji, Depok."
        />

        <div className="mt-10 grid gap-10 md:grid-cols-12 md:gap-12">
          <div className="flex flex-col gap-8 md:col-span-7">
            <p className="dropcap text-lg leading-[1.75] text-ink">
              Buka sejak Januari 2023 di Kukusan, Beji. Kafe ini lahir dari kebiasaan menampung
              kucing yang ditemukan di jalan, lalu memberi mereka ruang untuk bertemu orang.
            </p>

            <div>
              <h2 className="text-2xl text-ink">Kenapa ada website</h2>
              <p className="mt-2 leading-relaxed text-ink-muted">
                Dulu menu, profil kucing, dan reservasi tersebar di Instagram dan WhatsApp. Sekarang
                semuanya ada di satu tempat.
              </p>
            </div>
            <div className="border-t border-ink/15 pt-6">
              <h2 className="text-2xl text-ink">Asal kucing di sini</h2>
              <p className="mt-2 leading-relaxed text-ink-muted">
                Ada yang ditemukan di jalan, diserahkan pemilik lama, atau diselamatkan dari
                peternakan. Sebagian tinggal permanen di kafe.
              </p>
            </div>
            <div className="border-t border-ink/15 pt-6">
              <h2 className="text-2xl text-ink">Batasan layanan</h2>
              <p className="mt-2 leading-relaxed text-ink-muted">
                Tidak ada pembayaran di situs ini, dan kami tidak memantau kucing setelah diadopsi.
                Semua komunikasi lewat pengelola.
              </p>
            </div>
          </div>

          <div className="md:col-span-5">
            <img
              src="/media/cafe/interior-4.webp"
              alt="Ruang kafe Bilik Kucing"
              loading="lazy"
              className="aspect-4/5 w-full rounded-[var(--radius-card)] object-cover"
            />
            <p className="mt-2.5 border-t border-ink/15 pt-2 text-xs text-ink-muted">
              Ruang kafe, Kukusan, Beji.
            </p>

            <div className="mt-6 rounded-[var(--radius-card)] border border-ink/12 bg-paper p-5">
              <h2 className="font-display text-2xl text-ink">Kontak</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div>
                  <dt className="font-semibold text-ink">Alamat</dt>
                  <dd className="mt-1 text-ink-muted">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${settings.data?.cafe_name ?? 'Bilik Kucing'} ${settings.data?.address ?? ''}`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-ink/30 underline-offset-4 hover:text-ink"
                    >
                      {settings.data?.address}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-2 font-semibold text-ink">
                    <ClockIcon size={18} /> Jam buka
                  </dt>
                  <dd className="mt-1 text-ink-muted">{settings.data?.opening_hours}</dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap gap-2">
                {settings.data ? (
                  <a
                    href={waLink(
                      settings.data.whatsapp_number,
                      'Halo Bilik Kucing, saya mau tanya sesuatu.',
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-ink px-4 text-sm font-semibold text-cream"
                  >
                    <WhatsAppIcon size={18} /> WhatsApp
                  </a>
                ) : null}
                <a
                  href={`https://instagram.com/${settings.data?.instagram_handle?.replace('@', '') ?? 'bilik.kucing'}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-ink/25 px-4 text-sm font-semibold text-ink hover:bg-cream"
                >
                  <InstagramIcon size={18} /> Instagram
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-12 items-start gap-3 border-t border-ink/15 pt-6">
          <figure className="col-span-5">
            <img
              src="/media/cafe/interior-2.webp"
              alt="Meja panjang di ruang utama"
              loading="lazy"
              className="aspect-4/5 w-full rounded-[var(--radius-card)] object-cover"
            />
            <figcaption className="mt-2 text-xs text-ink-muted">
              Meja panjang di ruang utama.
            </figcaption>
          </figure>
          <figure className="col-span-4 mt-8">
            <img
              src="/media/cafe/hero-interior.webp"
              alt="Tanaman dan meja di Bilik Kucing"
              loading="lazy"
              className="aspect-3/4 w-full rounded-[var(--radius-card)] object-cover"
            />
            <figcaption className="mt-2 text-xs text-ink-muted">
              Sudut tanaman di dekat jendela.
            </figcaption>
          </figure>
          <figure className="col-span-3 mt-16">
            <img
              src="/media/menu/drink-2.webp"
              alt="Kopi di cup Bilik Kucing"
              loading="lazy"
              className="aspect-2/3 w-full rounded-[var(--radius-card)] object-cover"
            />
            <figcaption className="mt-2 text-xs text-ink-muted">Kopi rumahan.</figcaption>
          </figure>
        </div>
      </div>

      <section className="bg-tosca-soft">
        <div className="wrap py-14 sm:py-20">
          <ChapterHead
            id="alur"
            number="02"
            label="Alur adopsi"
            title="Lima langkah, dari melihat sampai bertemu"
            description="Ditulis sekali di sini supaya tidak ada dua versi cerita."
            action={
              <ButtonLink to="/kuis" size="sm">
                Mulai dari kuis
              </ButtonLink>
            }
          />

          <ol className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
            {adoptionSteps.map((langkah) => (
              <li key={langkah.nomor} className="border-t border-ink/30 pt-4">
                <p className="font-display text-3xl leading-none text-tosca-deep">
                  {langkah.nomor}
                </p>
                <h3 className="mt-3 text-lg font-bold text-ink">{langkah.judul}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{langkah.isi}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="wrap py-14 sm:py-20">
        {shelter.data ? (
          <section className="grid overflow-hidden rounded-[var(--radius-card)] bg-paper md:grid-cols-[0.85fr_1.15fr]">
            <img
              src={shelter.data.photo_url ?? '/media/cafe/interior-2.webp'}
              alt={shelter.data.name}
              loading="lazy"
              className="h-56 w-full object-cover md:h-full md:min-h-80"
            />
            <div className="flex flex-col justify-center gap-3 p-6 sm:p-10">
              <p className="text-xs font-semibold text-tosca-deep">Titipan dari shelter</p>
              <h2 className="display-lg text-ink">{shelter.data.name}</h2>
              <p className="max-w-md text-sm leading-relaxed text-ink">{shelter.data.story}</p>
              <p className="text-sm text-ink-muted">{shelter.data.contact_info}</p>
              <p className="mt-1 text-xs text-tosca-deep">
                Kucing titipan tinggal di foster home sampai ada yang mengadopsi.
              </p>
            </div>
          </section>
        ) : null}

        <section
          className="mt-14 grid gap-8 rounded-[var(--radius-card)] border border-ink/12 bg-paper p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14"
          id="ulasan"
        >
          <div>
            <h2 className="display-lg text-ink">Beri penilaian</h2>
            <p className="mt-3 max-w-sm text-ink-muted">
              Beri tahu kami apa yang perlu diperbaiki. Ulasan tidak ditampilkan di halaman ini.
            </p>
            <p className="mt-4 max-w-sm text-sm text-ink-muted">
              Catatan dibaca pengelola sebelum membuka kafe, dan dipakai untuk memperbaiki menu atau
              pelayanan.
            </p>
          </div>

          <div>
            {sent ? (
              <div className="rounded-[var(--radius-card)] border border-tosca-deep/30 bg-tosca-soft p-5">
                <p className="font-semibold text-ink">Ulasanmu sudah masuk.</p>
                <p className="mt-1 text-sm text-ink">
                  Terima kasih. Kalau ada yang mendesak, chat WhatsApp pengelola.
                </p>
                <Button variant="ghost" className="mt-3 px-0!" onClick={() => setSent(false)}>
                  Kirim ulasan lain
                </Button>
              </div>
            ) : (
              <form onSubmit={sendFeedback} className="flex flex-col gap-4" noValidate>
                <Input
                  label="Nama"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Boleh nama panggilan"
                />
                <fieldset>
                  <legend className="text-sm font-semibold text-ink">Rating</legend>
                  <div className="mt-1.5 flex gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Beri ${value} bintang`}
                        aria-pressed={rating === value}
                        className={
                          value <= rating
                            ? 'grid size-11 place-items-center rounded-full text-orange-deep'
                            : 'grid size-11 place-items-center rounded-full text-ink/30 hover:text-ink/60'
                        }
                      >
                        <StarIcon size={26} />
                      </button>
                    ))}
                  </div>
                </fieldset>
                <Textarea
                  label="Catatan"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Menu, pelayanan, atau suasana kafe"
                />
                <Button type="submit" disabled={sending}>
                  {sending ? 'Mengirim' : 'Kirim ulasan'}
                </Button>
              </form>
            )}
          </div>
        </section>

        <p className="mt-10 text-sm text-ink-muted">
          Punya pertanyaan soal adopsi?{' '}
          <Link to="/artikel" className="underline underline-offset-4">
            Cek artikelnya
          </Link>
          . Sebagian besar pertanyaan sudah dijawab di sana.
        </p>
      </div>
    </div>
  );
}
