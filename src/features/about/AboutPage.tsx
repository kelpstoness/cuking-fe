import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useSiteSettings } from '@/features/site/useSiteSettings';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { useToast } from '@/components/ui/Toast';
import { ClockIcon, InstagramIcon, StarIcon, WhatsAppIcon } from '@/components/ui/icons';
import { waLink } from '@/lib/format';

const alur = [
  {
    title: 'Isi kuis kecocokan',
    body: 'Enam pertanyaan soal rumah dan kebiasaan. Keluar tiga kucing plus alasannya.',
  },
  {
    title: 'Baca profil kucingnya',
    body: 'Ada cerita, catatan kesehatan, sama status adopsinya.',
  },
  {
    title: 'Kirim pengajuan',
    body: 'Isi form dari halaman profil. Masuk ke panel pengelola.',
  },
  {
    title: 'Ngobrol dan ketemu',
    body: 'Pengelola WA buat atur jadwal ketemu.',
  },
];

export function AboutPage() {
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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="max-w-3xl">
        <h1 className="text-5xl text-brown sm:text-6xl">Tentang Bilik Kucing</h1>
        <p className="mt-3 text-lg leading-relaxed text-brown-muted">
          Buka sejak Januari 2023 di Kukusan, Beji. Kafe, sekaligus rumah singgah buat kucing rescue.
        </p>
      </header>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col gap-6 text-[1.02rem] leading-relaxed text-brown">
          <section>
            <h2 className="text-2xl text-brown">Kenapa ada website</h2>
            <p className="mt-2">
              Dulu menu, profil kucing, dan reservasi nyebar di Instagram sama WhatsApp. Sekarang semuanya di
              sini.
            </p>
          </section>
          <section>
            <h2 className="text-2xl text-brown">Asal kucing di sini</h2>
            <p className="mt-2">
              Ada yang ketemu di jalan, ada yang diserahin pemilik lama, ada yang diselametin dari peternakan.
              Sebagian tinggal permanen di kafe.
            </p>
          </section>
          <section>
            <h2 className="text-2xl text-brown">Batasan layanan</h2>
            <p className="mt-2">
              Nggak ada pembayaran di sini, dan kami nggak mantau kucing setelah diadopsi. Semua lewat
              pengelola.
            </p>
          </section>
          <div className="grid grid-cols-3 gap-3">
            <img src="/media/cafe/interior-4.webp" alt="Ruang kafe Bilik Kucing" className="aspect-square w-full rounded-[14px] object-cover" />
            <img src="/media/cats/tuna.webp" alt="Tuna" className="aspect-square w-full rounded-[14px] object-cover" />
            <img src="/media/cafe/interior-2.webp" alt="Area tempat duduk" className="aspect-square w-full rounded-[14px] object-cover" />
          </div>
        </div>

        <div className="card-flat flex flex-col gap-5 p-5">
          <div>
            <h2 className="text-2xl text-brown">Kontak</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex gap-3">
                <img src="/illustrations/pin.webp" alt="" aria-hidden="true" className="mt-0.5 w-4 shrink-0" />
                <div>
                  <dt className="font-semibold text-brown">Alamat</dt>
                  <dd className="text-brown-muted">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${settings.data?.cafe_name ?? 'Bilik Kucing'} ${settings.data?.address ?? ''}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-brown/30 underline-offset-4 hover:text-brown"
                    >
                      {settings.data?.address}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <ClockIcon size={18} />
                <div>
                  <dt className="font-semibold text-brown">Jam buka</dt>
                  <dd className="text-brown-muted">{settings.data?.opening_hours}</dd>
                </div>
              </div>
            </dl>
          </div>
          <img src="/illustrations/cloud.webp" alt="" aria-hidden="true" className="w-16 opacity-80" />
          <div className="flex flex-wrap gap-2">
            {settings.data ? (
              <a
                href={waLink(settings.data.whatsapp_number, 'Halo Bilik Kucing, saya mau tanya sesuatu.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] bg-brown px-4 text-sm font-semibold text-cream"
              >
                <WhatsAppIcon size={18} /> WhatsApp
              </a>
            ) : null}
            <a
              href={`https://instagram.com/${settings.data?.instagram_handle?.replace('@', '') ?? 'bilik.kucing'}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-field)] border border-brown/25 px-4 text-sm font-semibold text-brown hover:bg-cream"
            >
              <InstagramIcon size={18} /> Instagram
            </a>
          </div>
        </div>
      </div>

      <section className="mt-14">
        <h2 className="text-4xl text-brown">Alur adopsi</h2>
        <ol className="mt-6 grid gap-5 sm:grid-cols-2">
          {alur.map((item, index) => (
            <li key={item.title} className="rounded-[var(--radius-card)] border border-brown/15 bg-paper p-5">
              <span className="grid size-8 place-items-center rounded-full bg-tosca text-sm font-bold text-brown">
                {index + 1}
              </span>
              <h3 className="mt-3 text-xl text-brown">{item.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-brown-muted">{item.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink to="/kuis">Mulai dari kuis</ButtonLink>
          <ButtonLink to="/kucing" variant="outline">
            Lihat kucing dulu
          </ButtonLink>
        </div>
      </section>

      {shelter.data ? (
        <section className="mt-14 grid gap-6 rounded-[var(--radius-card)] bg-tosca-soft p-6 sm:p-8 md:grid-cols-[0.8fr_1.2fr] md:items-center">
          <img
            src={shelter.data.photo_url ?? '/media/cafe/interior-2.webp'}
            alt={shelter.data.name}
            className="aspect-4/3 w-full rounded-[14px] object-cover"
          />
          <div>
            <h2 className="text-3xl text-brown">Titipan dari shelter</h2>
            <p className="mt-2 font-semibold text-tosca-deep">{shelter.data.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-brown">{shelter.data.story}</p>
            <p className="mt-2 text-sm text-brown-muted">{shelter.data.contact_info}</p>
          </div>
        </section>
      ) : null}

      <section className="mt-14 max-w-2xl" id="ulasan">
        <h2 className="text-4xl text-brown">Kasih nilai</h2>
        <p className="mt-2 text-brown-muted">
          Buat kami tahu apa yang perlu dibenerin. Ulasan nggak tampil di sini.
        </p>

        {sent ? (
          <div className="mt-5 rounded-[var(--radius-card)] border border-tosca-deep/30 bg-tosca-soft p-5">
            <p className="font-semibold text-brown">Ulasanmu sudah masuk.</p>
            <p className="mt-1 text-sm text-brown">Makasih. Kalau ada yang urgent, chat WA aja.</p>
            <Button variant="ghost" className="mt-3 px-0" onClick={() => setSent(false)}>
              Kirim ulasan lain
            </Button>
          </div>
        ) : (
          <form onSubmit={sendFeedback} className="card-flat mt-5 flex flex-col gap-4 p-5">
            <Input label="Nama" value={name} onChange={(event) => setName(event.target.value)} placeholder="Boleh nama panggilan" />
            <fieldset>
              <legend className="text-sm font-semibold text-brown">Rating</legend>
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
                        : 'grid size-11 place-items-center rounded-full text-brown/30 hover:text-brown/60'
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
      </section>

      <p className="mt-10 text-xs text-brown-muted">
        Punya pertanyaan soal adopsi?{' '}
        <Link to="/artikel" className="underline underline-offset-4">
          Cek artikelnya
        </Link>
        , biasanya udah dijawab di sana.
      </p>
    </div>
  );
}
