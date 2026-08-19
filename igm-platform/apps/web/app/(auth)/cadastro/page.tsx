'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { api, ApiError } from '@/lib/api';

const schema = z.object({
  fullName: z.string().min(2, 'Informe seu nome completo.'),
  email: z.string().email('Informe um e-mail válido.'),
  password: z
    .string()
    .min(8, 'A senha deve ter ao menos 8 caracteres.')
    .regex(/\d/, 'A senha deve conter ao menos 1 número.'),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'Você precisa aceitar os termos para continuar.' }),
  }),
});
type FormValues = z.infer<typeof schema>;

export default function CadastroPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      await api.post('/auth/register', {
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      });
      router.push('/login?registered=1');
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Não foi possível criar sua conta.');
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 p-8">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm" noValidate>
        <h1 className="font-display text-2xl font-semibold">Crie sua conta gratuita</h1>
        <p className="mt-2 mb-8 text-[14.5px] text-neutral-600">
          Leva menos de 1 minuto. Sem cartão de crédito.
        </p>

        {serverError && (
          <div role="alert" className="mb-5 rounded-md border border-danger/25 bg-red-50 px-4 py-3 text-[13.5px] text-red-800">
            {serverError}
          </div>
        )}

        <div className="mb-5">
          <label htmlFor="fullName" className="mb-2 block text-[13px] font-semibold">Nome completo</label>
          <input id="fullName" className="w-full rounded-md border border-neutral-200 px-4 py-3 text-[14.5px] focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20" {...register('fullName')} />
          {errors.fullName && <p className="mt-1.5 text-[12.5px] text-danger">{errors.fullName.message}</p>}
        </div>

        <div className="mb-5">
          <label htmlFor="email" className="mb-2 block text-[13px] font-semibold">E-mail</label>
          <input id="email" type="email" className="w-full rounded-md border border-neutral-200 px-4 py-3 text-[14.5px] focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20" {...register('email')} />
          {errors.email && <p className="mt-1.5 text-[12.5px] text-danger">{errors.email.message}</p>}
        </div>

        <div className="mb-5">
          <label htmlFor="password" className="mb-2 block text-[13px] font-semibold">Senha</label>
          <input id="password" type="password" className="w-full rounded-md border border-neutral-200 px-4 py-3 text-[14.5px] focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20" {...register('password')} />
          {errors.password ? (
            <p className="mt-1.5 text-[12.5px] text-danger">{errors.password.message}</p>
          ) : (
            <p className="mt-1.5 text-[12px] text-neutral-400">Use ao menos 8 caracteres com 1 número.</p>
          )}
        </div>

        <label className="mb-6 flex items-start gap-2 text-[13px] text-neutral-600">
          <input type="checkbox" className="mt-0.5" {...register('acceptTerms')} />
          Concordo com os <Link href="/termos" className="font-semibold text-gold-700">Termos de Uso</Link> e a{' '}
          <Link href="/privacidade" className="font-semibold text-gold-700">Política de Privacidade</Link>.
        </label>
        {errors.acceptTerms && <p className="mb-4 -mt-4 text-[12.5px] text-danger">{errors.acceptTerms.message}</p>}

        <Button type="submit" variant="primary" className="w-full" loading={isSubmitting}>
          Criar conta
        </Button>

        <p className="mt-6 text-center text-[13.5px] text-neutral-600">
          Já tem uma conta? <Link href="/login" className="font-semibold text-gold-700">Fazer login</Link>
        </p>
      </form>
    </main>
  );
}
