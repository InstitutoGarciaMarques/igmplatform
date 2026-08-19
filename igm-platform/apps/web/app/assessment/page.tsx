'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

interface Question {
  id: string;
  text: string;
  domain: { label: string };
}
interface Domain {
  id: string;
  label: string;
  questions: Question[];
}

const OPTIONS = ['Quase nunca', 'Raramente', 'Às vezes', 'Frequentemente', 'Quase sempre'];

export default function AssessmentPage() {
  const [stage, setStage] = useState<'intro' | 'questions' | 'loading' | 'result'>('intro');
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [resultId, setResultId] = useState<string | null>(null);

  const { data: domains } = useQuery<Domain[]>({
    queryKey: ['assessment-questionnaire'],
    queryFn: () => api.get('/assessments/questionnaire'),
    enabled: stage !== 'intro',
  });

  const questions = (domains ?? []).flatMap((d) => d.questions);

  const submitMutation = useMutation({
    mutationFn: () =>
      api.post<{ submissionId: string; resultId: string }>('/assessments', {
        responses: Object.entries(answers).map(([questionId, scoreValue]) => ({
          questionId,
          scoreValue,
        })),
      }),
    onSuccess: (data) => {
      setResultId(data.submissionId);
      setStage('result');
    },
  });

  const currentQuestion = questions[current];
  const progress = questions.length ? Math.round((current / questions.length) * 100) : 0;

  function selectAnswer(value: number) {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
  }

  function next() {
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
    } else {
      setStage('loading');
      submitMutation.mutate();
    }
  }

  return (
    <main className="min-h-screen bg-neutral-50">
      <div className="border-b border-neutral-200 bg-white px-6 py-5">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <span className="font-display text-[15px] font-semibold">
            Instituto Garcia Marques™
          </span>
          {stage === 'questions' && (
            <div className="w-64">
              <div
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 overflow-hidden rounded-full bg-neutral-200"
              >
                <div
                  className="h-full rounded-full bg-gold-500 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1.5 text-right text-[12px] text-neutral-400">
                Pergunta {current + 1} de {questions.length}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-xl px-6 py-16">
        {stage === 'intro' && (
          <div>
            <p className="text-[13px] font-bold uppercase tracking-widest text-gold-700">
              SOH Assessment™
            </p>
            <h1 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">
              Descubra seu perfil no Sistema Operacional Humano™
            </h1>
            <p className="mt-4 max-w-md text-neutral-600">
              Um diagnóstico gratuito que revela seus padrões de pensamento — com recomendação
              personalizada ao final.
            </p>
            <Button variant="primary" size="lg" className="mt-8" onClick={() => setStage('questions')}>
              Iniciar Avaliação
            </Button>
          </div>
        )}

        {stage === 'questions' && currentQuestion && (
          <div>
            <span className="mb-3 block text-[12.5px] font-bold uppercase tracking-wide text-gold-700">
              {currentQuestion.domain.label}
            </span>
            <h2 className="mb-8 font-display text-2xl font-medium leading-snug sm:text-[28px]">
              {currentQuestion.text}
            </h2>
            <div role="radiogroup" className="mb-9 flex flex-col gap-3">
              {OPTIONS.map((opt, i) => {
                const selected = answers[currentQuestion.id] === i;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => selectAnswer(i)}
                    className={`flex items-center gap-3.5 rounded-md border px-5 py-4 text-left text-[15px] font-medium transition-colors ${
                      selected
                        ? 'border-gold-500 bg-gold-100'
                        : 'border-neutral-200 hover:border-gold-400 hover:bg-gold-100/60'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 flex-shrink-0 rounded-full border-[1.5px] ${
                        selected ? 'border-gold-600 bg-gold-600' : 'border-neutral-400'
                      }`}
                    />
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between">
              <button
                type="button"
                disabled={current === 0}
                onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                className="font-semibold text-gold-700 disabled:opacity-0"
              >
                ← Voltar
              </button>
              <Button
                variant="primary"
                disabled={answers[currentQuestion.id] === undefined}
                onClick={next}
              >
                {current === questions.length - 1 ? 'Ver meu resultado' : 'Continuar'}
              </Button>
            </div>
          </div>
        )}

        {stage === 'loading' && (
          <div className="py-20 text-center">
            <div
              className="mx-auto mb-8 h-16 w-16 animate-spin rounded-full border-[3px] border-neutral-200 border-t-gold-500"
              role="status"
              aria-live="polite"
            />
            <p className="text-neutral-600">Calculando seu perfil...</p>
          </div>
        )}

        {stage === 'result' && (
          <div className="text-center">
            <p className="text-[13px] font-bold uppercase tracking-widest text-gold-700">
              Seu resultado
            </p>
            <h1 className="mt-4 font-display text-3xl font-semibold">
              Seu Perfil no Sistema Operacional Humano™
            </h1>
            <p className="mx-auto mt-4 max-w-md text-neutral-600">
              Resultado salvo com sucesso (submissão {resultId}). Acesse seu Mapa Estratégico™
              na Área do Participante™ para ver as recomendações completas.
            </p>
            <Button variant="primary" size="lg" className="mt-8" onClick={() => (window.location.href = '/dashboard')}>
              Ver meu Mapa Estratégico™
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
