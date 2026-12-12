import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { quizStore } from '@/features/quiz/quizStore';
import type { UserPreferencePayload } from '@/types/domain';
import { cn } from '@/lib/cn';
import { usePageMeta } from '@/lib/usePageMeta';

type StepKey = keyof UserPreferencePayload;

interface Step {
  key: Exclude<StepKey, 'preferred_traits'> | 'preferred_traits';
  question: string;
  helper?: string;
  options: string[];
  multi?: boolean;
}

const steps: Step[] = [
  {
    key: 'living_condition',
    question: 'Tinggal di mana?',
    options: [
      'Rumah sendiri',
      'Rumah orang tua',
      'Kos atau apartemen kecil',
      'Kontrak, bisa pindah',
    ],
  },
  {
    key: 'allergy_status',
    question: 'Ada yang alergi kucing?',
    options: ['Tidak ada yang alergi', 'Ada, tapi ringan', 'Ada, cukup berat'],
  },
  {
    key: 'family_permission',
    question: 'Penghuni rumah sudah setuju?',
    options: ['Sudah dapat izin', 'Masih diskusi', 'Belum dibicarakan'],
  },
  {
    key: 'daily_free_time',
    question: 'Berapa waktu luangmu di rumah?',
    options: ['Kurang dari 2 jam', '2 sampai 4 jam', 'Lebih dari 4 jam'],
  },
  {
    key: 'cat_experience',
    question: 'Pernah pelihara kucing?',
    options: ['Belum pernah', 'Pernah dengan kucing keluarga', 'Pernah merawat sendiri'],
  },
  {
    key: 'preferred_traits',
    question: 'Sifat seperti apa yang kamu cari?',
    helper: 'Boleh pilih lebih dari satu.',
    options: ['Ramah', 'Manja', 'Kalem', 'Pemalu', 'Suka Bermain', 'Soliter', 'Vokal', 'Rakus'],
    multi: true,
  },
];

const initial: UserPreferencePayload = {
  living_condition: '',
  allergy_status: '',
  family_permission: '',
  daily_free_time: '',
  cat_experience: '',
  preferred_traits: [],
};

export function QuizPage() {
  usePageMeta(
    'Kuis kecocokan kucing, Bilik Kucing',
    'Enam pertanyaan soal rumah dan kebiasaan. Hasilnya tiga kucing yang paling cocok, dipakai pengelola sebagai bahan obrolan.',
  );

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<UserPreferencePayload>(initial);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const step = steps[index];
  const progress = index + 1;

  const value = answers[step.key];
  const filled = Array.isArray(value) ? value.length > 0 : Boolean(value);

  const choose = (option: string) => {
    setError(null);
    setAnswers((prev) => {
      if (step.multi) {
        const current = prev.preferred_traits;
        return {
          ...prev,
          preferred_traits: current.includes(option)
            ? current.filter((item) => item !== option)
            : [...current, option],
        };
      }
      return { ...prev, [step.key]: option };
    });
  };

  const next = async () => {
    if (index < steps.length - 1) {
      setIndex(index + 1);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const result = await api.quiz.submit(answers);
      quizStore.write({ preferences: answers, result });
      navigate('/hasil');
    } catch {
      setError('Perhitungan kecocokan gagal. Coba kirim lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wrap py-10 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[var(--radius-card)] border border-ink/12 bg-paper lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="hidden flex-col bg-tosca-deep lg:flex">
          <div className="p-8 pb-0">
            <p className="chapter text-cream/75">
              <span className="chapter-num text-sand">Kuis</span>
              Dua menit
            </p>
            <p className="display-lg mt-4 text-cream">Cerita soal rumahmu</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/85">
              Enam pertanyaan soal tempat tinggal, waktu, dan pengalaman dengan kucing. Hasilnya
              dipakai pengelola sebagai bahan obrolan, bukan penilaian otomatis.
            </p>
          </div>
          <div className="relative mt-6 min-h-48 flex-1 overflow-hidden">
            <img
              src="/media/cats/micah-960.webp"
              alt="Micah, kucing di Bilik Kucing"
              className="absolute inset-0 size-full object-cover object-[50%_45%]"
            />
          </div>
          <p className="px-8 py-4 text-xs text-cream/70">Bilik Kucing, Kukusan, Beji.</p>
        </aside>

        <div className="flex flex-col p-6 sm:p-9">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-xs font-semibold text-ink-muted">
              Pertanyaan {progress} dari {steps.length}
            </p>
            <p className="hidden text-xs text-ink-muted sm:block">Sekitar 2 menit</p>
          </div>

          <div
            className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-ink/10"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-label={`Pertanyaan ${progress} dari ${steps.length}`}
          >
            <div
              className="h-full bg-tosca-deep transition-[width] duration-300"
              style={{ width: `${(progress / steps.length) * 100}%` }}
            />
          </div>

          <h1 id="pertanyaan" className="display-lg mt-8 text-ink">
            {step.question}
          </h1>
          {step.helper ? <p className="mt-2 text-sm text-ink-muted">{step.helper}</p> : null}

          <div
            className="mt-6 grid gap-2.5 sm:grid-cols-2"
            role={step.multi ? 'group' : 'radiogroup'}
            aria-labelledby="pertanyaan"
          >
            {step.options.map((option) => {
              const checked = Array.isArray(value) ? value.includes(option) : value === option;
              return (
                <button
                  key={option}
                  type="button"
                  role={step.multi ? 'checkbox' : 'radio'}
                  aria-checked={checked}
                  onClick={() => choose(option)}
                  className={cn(
                    'flex min-h-14 items-center gap-3 rounded-[var(--radius-field)] border px-4 py-3 text-left text-base font-semibold transition-colors',
                    checked
                      ? 'border-tosca-deep bg-tosca-soft text-ink'
                      : 'border-ink/20 bg-page text-ink hover:border-ink/45',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-5 shrink-0 place-items-center border-2',
                      step.multi ? 'rounded-[2px]' : 'rounded-full',
                      checked ? 'border-tosca-deep bg-tosca-deep' : 'border-ink/35',
                    )}
                    aria-hidden="true"
                  >
                    {checked ? <span className="size-2 rounded-full bg-cream" /> : null}
                  </span>
                  {option}
                </button>
              );
            })}
          </div>

          {error ? (
            <p role="alert" className="mt-4 text-sm font-semibold text-clay-deep">
              {error}
            </p>
          ) : null}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-ink/12 pt-5">
            {index > 0 ? (
              <Button variant="ghost" onClick={() => setIndex(index - 1)}>
                Kembali
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-3">
              {!filled ? (
                <p className="hidden text-xs text-ink-muted sm:block">
                  {step.multi ? 'Pilih minimal satu.' : 'Pilih satu untuk lanjut.'}
                </p>
              ) : null}
              <Button onClick={() => void next()} disabled={submitting || !filled}>
                {submitting
                  ? 'Mencari yang cocok'
                  : index === steps.length - 1
                    ? 'Lihat kucingnya'
                    : 'Lanjut'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <p className="mx-auto mt-4 max-w-5xl text-xs text-ink-muted">
        Jawabanmu hanya dipakai untuk mencocokkan kucing, tidak dibagikan ke pihak lain.
      </p>
    </div>
  );
}
