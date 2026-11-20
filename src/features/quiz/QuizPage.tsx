import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';
import { quizStore } from '@/features/quiz/quizStore';
import type { UserPreferencePayload } from '@/types/domain';
import { cn } from '@/lib/cn';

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
    question: 'Tinggal di rumah seperti apa?',
    helper: 'Ini menentukan seberapa luas ruang gerak kucing nanti.',
    options: ['Rumah sendiri', 'Rumah bersama keluarga', 'Kos atau apartemen kecil', 'Kontrak, bisa pindah'],
  },
  {
    key: 'allergy_status',
    question: 'Ada yang alergi kucing di rumah?',
    helper: 'Kalau ada, kami urutkan kucing dengan bulu yang lebih aman.',
    options: ['Tidak ada yang alergi', 'Ada, tapi ringan', 'Ada, cukup berat'],
  },
  {
    key: 'family_permission',
    question: 'Penghuni rumah sudah setuju?',
    helper: 'Pengajuan yang belum ada izin biasanya kami tangguhkan dulu.',
    options: ['Sudah dapat izin', 'Masih diskusi', 'Belum dibicarakan'],
  },
  {
    key: 'daily_free_time',
    question: 'Berapa waktu luangmu di rumah tiap hari?',
    helper: 'Kucing yang aktif butuh waktu main, bukan cuma makan.',
    options: ['Kurang dari 2 jam', '2 sampai 4 jam', 'Lebih dari 4 jam'],
  },
  {
    key: 'cat_experience',
    question: 'Pernah merawat kucing sebelumnya?',
    helper: 'Bukan syarat wajib. Ini buat menyesuaikan karakter kucing.',
    options: ['Belum pernah', 'Pernah dengan kucing keluarga', 'Pernah merawat sendiri'],
  },
  {
    key: 'preferred_traits',
    question: 'Sifat kucing seperti apa yang kamu cari?',
    helper: 'Pilih satu atau lebih. Kucing yang punya sifat ini akan naik peringkatnya.',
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
      return { ...prev, [step.key]: option } as UserPreferencePayload;
    });
  };

  const next = async () => {
    if (!filled) return;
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
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold text-brown-muted">Kuis kecocokan</p>
      <h1 className="mt-2 text-4xl text-brown sm:text-5xl">Kenalan dulu sama keseharianmu</h1>
      <p className="mt-3 text-brown-muted">
        Enam pertanyaan, tidak perlu daftar akun. Hasilnya bisa langsung kamu simpan dan pakai saat mengajukan
        adopsi.
      </p>

      <div className="mt-8">
        <Stepper step={progress} total={steps.length} />
      </div>

      <div className="card-flat mt-6 p-6 sm:p-8">
        <h2 className="text-2xl text-brown sm:text-3xl">{step.question}</h2>
        {step.helper ? <p className="mt-1 text-sm text-brown-muted">{step.helper}</p> : null}

        <div className="mt-5 flex flex-col gap-2.5" role={step.multi ? 'group' : 'radiogroup'} aria-labelledby="pertanyaan">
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
                  'flex min-h-12 items-center gap-3 rounded-[var(--radius-field)] border px-4 py-3 text-left text-[0.95rem] font-semibold transition-colors',
                  checked
                    ? 'border-tosca-deep bg-tosca-soft text-brown'
                    : 'border-brown/20 bg-paper text-brown hover:border-brown/40',
                )}
              >
                <span
                  className={cn(
                    'grid size-5 shrink-0 place-items-center border-2',
                    step.multi ? 'rounded-[6px]' : 'rounded-full',
                    checked ? 'border-tosca-deep bg-tosca-deep' : 'border-brown/35',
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

        <div className="mt-7 flex items-center justify-between gap-3">
          {index > 0 ? (
            <Button variant="ghost" onClick={() => setIndex(index - 1)}>
              Kembali
            </Button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-3">
            {!filled ? (
              <p className="text-xs text-brown-muted">
                {step.multi ? 'Pilih minimal satu sifat.' : 'Pilih satu opsi untuk lanjut.'}
              </p>
            ) : null}
            <Button onClick={() => void next()} disabled={submitting || !filled}>
              {submitting ? 'Menghitung kecocokan' : index === steps.length - 1 ? 'Lihat hasil' : 'Lanjut'}
            </Button>
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-brown-muted">
        Jawabanmu hanya dipakai untuk menghitung saran kucing. Tidak dibagikan ke pihak lain.
      </p>
    </div>
  );
}
