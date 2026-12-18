import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FormError } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { CatIcon, FloppyDiskIcon, ListChecksIcon } from '@phosphor-icons/react';
import { QuestionCard } from '@/features/quiz/QuestionCard';
import {
  fromPreferences,
  quizSteps,
  toPreferencePayload,
  type QuizAnswers,
} from '@/features/quiz/steps';
import { ScreeningResult } from '@/features/quiz/ScreeningResult';
import { screeningKey, useScreening } from '@/features/quiz/useScreening';
import { useAuth } from '@/features/auth/AuthContext';
import { usePageMeta } from '@/lib/usePageMeta';

const emptyAnswers: QuizAnswers = Object.fromEntries(quizSteps.map((step) => [step.key, []]));
const Q1_KEY = 'cuking-kuis-q1';

export function QuizPage() {
  usePageMeta(
    'Screening kecocokan kucing, Bilik Kucing',
    'Sepuluh pertanyaan soal rumah dan kebiasaan. Hasilnya tiga kucing yang paling cocok menurut perhitungan pengelola.',
  );

  const { user, loading } = useAuth();
  // Beranda menampilkan pertanyaan pertama. Jawabannya dibawa lewat state, dan disimpan di
  // sessionStorage supaya tidak hilang saat tamu diarahkan masuk atau daftar dulu.
  const fromHome = (useLocation().state as { housing_type?: string } | null)?.housing_type;
  const [prefill] = useState(() => {
    if (fromHome) {
      sessionStorage.setItem(Q1_KEY, JSON.stringify({ value: fromHome, at: Date.now() }));
      return fromHome;
    }
    // Hanya dipakai kalau baru saja ditinggal untuk masuk atau daftar, supaya jawaban lama
    // tidak terus membuka form untuk akun yang sudah punya hasil.
    try {
      const kept = JSON.parse(sessionStorage.getItem(Q1_KEY) ?? 'null') as {
        value: string;
        at: number;
      } | null;
      if (kept && Date.now() - kept.at < 30 * 60_000) return kept.value;
    } catch {
      // Isian rusak diabaikan.
    }
    sessionStorage.removeItem(Q1_KEY);
    return undefined;
  });
  const [index, setIndex] = useState(prefill ? 1 : 0);
  const [direction, setDirection] = useState<'next' | 'back'>('next');
  // Null berarti belum diubah. Isian awalnya dihitung di bawah setelah screening termuat.
  const [edited, setAnswers] = useState<QuizAnswers | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params] = useSearchParams();
  // Akun yang sudah screening melihat hasilnya. Form hanya muncul lewat
  // "Ulangi screening" atau saat datang dari pertanyaan pertama di beranda.
  const retake = params.has('ulang') || Boolean(prefill);
  const screening = useScreening();

  if (loading || (user && screening.isPending && screening.fetchStatus !== 'idle')) {
    return (
      <div className="wrap py-16">
        <LoadingState label="Memeriksa sesi" rows={2} />
      </div>
    );
  }

  // BE menyimpan preferensi pada akun, jadi screening butuh login lebih dulu.
  if (!user) {
    return (
      <div className="wrap pt-10 pb-24 sm:pt-14">
        <div className="relative mx-auto mt-16 max-w-xl animate-rise rounded-card border border-line bg-white p-6 shadow-raised sm:mt-20 sm:p-8">
          <img
            src="/illustrations/dusty.webp"
            alt=""
            className="absolute right-6 bottom-full w-28 translate-y-[18%] sm:w-32"
          />
          <h1 className="text-3xl leading-tight text-ink sm:text-4xl">
            Masuk dulu untuk screening
          </h1>
          <p className="mt-3 leading-relaxed text-body">
            Jawaban screening disimpan di akunmu, supaya hasilnya bisa kamu buka lagi dan ikut
            terbaca pengelola saat kamu mengajukan adopsi.
          </p>
          <ul className="mt-5 grid gap-3 border-y border-line py-4 text-[15px] text-ink">
            <li className="flex items-center gap-3">
              <ListChecksIcon size={20} className="shrink-0 text-green" aria-hidden />
              {quizSteps.length} pertanyaan pilihan, tanpa isian panjang
            </li>
            <li className="flex items-center gap-3">
              <CatIcon size={20} className="shrink-0 text-green" aria-hidden />
              Hasilnya tiga kucing yang paling cocok dengan rumahmu
            </li>
            <li className="flex items-center gap-3">
              <FloppyDiskIcon size={20} className="shrink-0 text-green" aria-hidden />
              Tersimpan di akun dan ikut terkirim saat kamu mengajukan adopsi
            </li>
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/masuk?lanjut=/kuis" size="lg">
              Masuk
            </ButtonLink>
            <ButtonLink to="/daftar?lanjut=/kuis" variant="secondary" size="lg">
              Buat akun
            </ButtonLink>
          </div>
          <p className="mt-4 text-[15px] text-mute">
            Sudah punya akun?{' '}
            <Link
              to="/masuk?lanjut=/kuis"
              className="font-semibold text-green underline underline-offset-4"
            >
              Masuk di sini
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  if (!retake && screening.isError) {
    return (
      <div className="wrap py-14">
        <h1 className="sr-only">Screening</h1>
        <ErrorState
          description="Hasil screening-mu belum bisa dimuat. Cek koneksi lalu coba lagi."
          onRetry={() => void screening.refetch()}
          error={screening.error}
        />
      </div>
    );
  }

  if (!retake && screening.data && screening.data.result.recommendations.length > 0) {
    return <ScreeningResult screening={screening.data} />;
  }

  // Jawaban tersimpan, tapi saat itu tidak ada kucing berstatus Tersedia untuk dihitung.
  if (!retake && screening.data?.screened_at) {
    return (
      <div className="wrap py-14">
        <EmptyState
          headingLevel="h1"
          title="Belum ada kucing yang bisa diadopsi"
          description="Jawaban screening-mu sudah tersimpan. Saat ini belum ada kucing berstatus bisa diadopsi, jadi belum ada yang bisa dicocokkan. Ulangi screening nanti setelah ada kucing baru."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <ButtonLink to="/reservasi">Reservasi kunjungan</ButtonLink>
              <ButtonLink to="/kuis?ulang=1" variant="secondary">
                Ulangi screening
              </ButtonLink>
            </div>
          }
        />
      </div>
    );
  }

  // "Ubah jawaban" membuka form berisi jawaban terakhir. Jawaban dari beranda menggantikan
  // pertanyaan pertama saja.
  const saved =
    retake && screening.data?.preferences
      ? fromPreferences(screening.data.preferences)
      : emptyAnswers;
  const base = prefill ? { ...saved, housing_type: [prefill] } : saved;
  const answers = edited ?? base;

  const step = quizSteps[index];
  const last = index === quizSteps.length - 1;
  const selected = answers[step.key] ?? [];

  const choose = (option: string) => {
    setError(null);
    setAnswers((edits) => {
      const prev = edits ?? base;
      const current = prev[step.key] ?? [];
      if (!step.multi) return { ...prev, [step.key]: [option] };
      return {
        ...prev,
        [step.key]: current.includes(option)
          ? current.filter((item) => item !== option)
          : [...current, option],
      };
    });
  };

  const next = async () => {
    if (!last) {
      setDirection('next');
      setIndex(index + 1);
      return;
    }
    setSubmitting(true);
    setError(null);
    const payload = toPreferencePayload(answers);
    try {
      const result = await api.quiz.submit(payload);
      queryClient.setQueryData(screeningKey(user.id), {
        preferences: payload,
        result,
        screened_at: new Date().toISOString(),
      });
      // Ambil ulang dari server supaya tanggal dan status kucing sesuai data tersimpan.
      void queryClient.invalidateQueries({ queryKey: ['screening'] });
      setIndex(0);
      setAnswers(null);
      sessionStorage.removeItem(Q1_KEY);
      navigate('/kuis', { replace: true });
      window.scrollTo({ top: 0 });
    } catch {
      setError('Hasilnya gagal dihitung. Coba kirim lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wrap pt-10 pb-24 sm:pt-14 lg:pb-36">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-4xl leading-[1.08] text-ink sm:text-5xl">Cerita soal rumahmu</h1>
        <p className="mt-4 max-w-xl leading-relaxed text-body sm:text-lg">
          Jawabanmu dipakai untuk mencari kucing yang cocok. Hasilnya bahan obrolan dengan
          pengelola, bukan keputusan otomatis.
        </p>
        {retake && screening.data ? (
          <p className="mt-4 max-w-xl text-[15px] text-body">
            Jawaban baru akan menggantikan screening sebelumnya.{' '}
            <Link to="/kuis" className="font-semibold text-green underline underline-offset-4">
              Batal, kembali ke hasilku
            </Link>
          </p>
        ) : null}

        <div className="relative mt-24 sm:mt-28">
          <img
            src="/illustrations/dusty.webp"
            alt=""
            className="absolute right-6 bottom-full z-10 w-28 translate-y-[18%] sm:right-16 sm:w-36"
          />
          <QuestionCard index={index} selected={selected} onSelect={choose} direction={direction}>
            <div className="mt-5">
              <FormError>{error}</FormError>
            </div>
            <div className="mt-3 flex justify-end gap-3">
              {index > 0 ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setDirection('back');
                    setIndex(index - 1);
                  }}
                >
                  Kembali
                </Button>
              ) : null}
              <Button
                onClick={() => void next()}
                busy={submitting}
                disabled={selected.length === 0}
              >
                {last ? 'Lihat hasilnya' : 'Lanjut'}
              </Button>
            </div>
          </QuestionCard>
        </div>
      </div>
    </div>
  );
}
