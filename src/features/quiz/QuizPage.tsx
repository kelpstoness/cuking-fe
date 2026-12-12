import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { FormError } from '@/components/ui/Field';
import { QuestionCard } from '@/features/quiz/QuestionCard';
import { quizSteps } from '@/features/quiz/steps';
import { quizStore } from '@/features/quiz/quizStore';
import type { UserPreferencePayload } from '@/types/domain';
import { usePageMeta } from '@/lib/usePageMeta';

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
    'Screening kecocokan kucing, Bilik Kucing',
    'Enam pertanyaan soal rumah dan kebiasaan. Hasilnya tiga kucing yang paling cocok, dipakai pengelola sebagai bahan obrolan.',
  );

  // Beranda menampilkan pertanyaan pertama. Jawabannya dibawa ke sini lewat state.
  const prefill = (useLocation().state as Partial<UserPreferencePayload> | null)?.living_condition;
  const [index, setIndex] = useState(prefill ? 1 : 0);
  const [answers, setAnswers] = useState<UserPreferencePayload>({
    ...initial,
    living_condition: prefill ?? '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const step = quizSteps[index];
  const last = index === quizSteps.length - 1;
  const value = answers[step.key];
  const selected = Array.isArray(value) ? value : value ? [value] : [];

  const choose = (option: string) => {
    setError(null);
    setAnswers((prev) => {
      if (!step.multi) return { ...prev, [step.key]: option };
      const current = prev.preferred_traits;
      return {
        ...prev,
        preferred_traits: current.includes(option)
          ? current.filter((item) => item !== option)
          : [...current, option],
      };
    });
  };

  const next = async () => {
    if (!last) {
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

        <div className="relative mt-24 sm:mt-28">
          <img
            src="/illustrations/dusty.webp"
            alt=""
            className="absolute right-6 bottom-full z-10 w-28 translate-y-[18%] sm:right-16 sm:w-36"
          />
          <QuestionCard index={index} selected={selected} onSelect={choose}>
            <div className="mt-5">
              <FormError>{error}</FormError>
            </div>
            <div className="mt-3 flex justify-end gap-3">
              {index > 0 ? (
                <Button variant="secondary" onClick={() => setIndex(index - 1)}>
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
