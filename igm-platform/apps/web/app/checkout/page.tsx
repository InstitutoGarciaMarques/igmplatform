'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';

export default function CheckoutPage() {
  const params = useSearchParams();
  const router = useRouter();
  const courseId = params.get('courseId') ?? '';

  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const enrollMutation = useMutation({
    mutationFn: () =>
      api.post<{ enrollmentId: string; status: string }>(`/courses/${courseId}/enroll`, {
        paymentMethodId: 'pm_sim_' + Math.random().toString(36).slice(2),
      }),
    onSuccess: () => router.push('/dashboard?matricula=confirmada'),
    onError: (err) => {
      setServerError(err instanceof ApiError ? err.message : 'Não conseguimos processar seu pagamento.');
    },
  });

  function validateAndSubmit() {
    const nextErrors: Record<string, string> = {};
    if (cardName.trim().length < 2) nextErrors.cardName = 'Informe o nome como está no cartão.';
    if (cardNumber.replace(/\s/g, '').length < 13) nextErrors.cardNumber = 'Número de cartão inválido.';
    setErrors(nextErrors);
    setServerError(null);
    if (Object.keys(nextErrors).length === 0) enrollMutation.mutate();
  }

  if (!courseId) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8 text-center">
        <p className="text-neutral-600">Nenhum programa selecionado para matrícula.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-6 py-16">
      <h1 className="mb-2 font-display text-2xl font-semibold">Dados de pagamento</h1>
      <p className="mb-8 text-[14px] text-neutral-600">
        Suas informações são criptografadas e processadas com segurança.
      </p>

      {serverError && (
        <div role="alert" className="mb-6 rounded-md border border-danger/25 bg-red-50 px-4 py-3 text-[13.5px] text-red-800">
          {serverError}
        </div>
      )}

      <div className="mb-5">
        <label htmlFor="cardName" className="mb-2 block text-[13px] font-semibold">
          Nome no cartão
        </label>
        <input
          id="cardName"
          value={cardName}
          onChange={(e) => setCardName(e.target.value)}
          className="w-full rounded-md border border-neutral-200 px-4 py-3 text-[14.5px] focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
        />
        {errors.cardName && <p className="mt-1.5 text-[12.5px] text-danger">{errors.cardName}</p>}
      </div>

      <div className="mb-8">
        <label htmlFor="cardNumber" className="mb-2 block text-[13px] font-semibold">
          Número do cartão
        </label>
        <input
          id="cardNumber"
          value={cardNumber}
          onChange={(e) => setCardNumber(e.target.value)}
          placeholder="0000 0000 0000 0000"
          className="w-full rounded-md border border-neutral-200 px-4 py-3 text-[14.5px] focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
        />
        {errors.cardNumber && <p className="mt-1.5 text-[12.5px] text-danger">{errors.cardNumber}</p>}
      </div>

      <Button
        variant="primary"
        className="w-full"
        loading={enrollMutation.isPending}
        onClick={validateAndSubmit}
      >
        Confirmar e Matricular-se
      </Button>
    </main>
  );
}
