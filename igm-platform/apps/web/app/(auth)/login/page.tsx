'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { api, setAccessToken, ApiError } from '@/lib/api';

const schema = z.object({
  email: z.string().email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe sua senha.'),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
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
      const data = await api.post<{ accessToken: string; refreshToken: string }>(
        '/auth/login',
        values,
      );
      setAccessToken(data.accessToken);
      localStorage.setItem('igm_refresh', data.refreshToken);
      router.push('/dashboard');
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Não foi possível entrar. Tente novamente.',
      );
    }
  };

  return (
    <main className="grid min-h-screen grid-cols-1 md:grid-cols-2">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-primary-950 to-primary-800 p-14 text-white md:flex">
        <span className="font-display text-lg font-semibold">Instituto Garcia Marques™</span>
        <blockquote className="max-w-sm font-display text-2xl font-medium leading-snug">
          &ldquo;Somos totalmente responsáveis pela maneira como pensamos, sentimos e
          agimos.&rdquo;
        </blockquote>
        <span className="text-[13px] text-white/40">© Instituto Garcia Marques™</span>
      </section>

      <section className="flex items-center justify-center p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm" noValidate>
          <h1 className="font-display text-2xl font-semibold">Bem-vindo(a) de volta</h1>
          <p className="mt-2 mb-8 text-[14.5px] text-neutral-600">
            Acesse sua Área do Participante™.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mb-5 rounded-md border border-danger/25 bg-red-50 px-4 py-3 text-[13.5px] text-red-800"
            >
              {serverError}
            </div>
          )}

          <div className="mb-5">
            <label htmlFor="email" className="mb-2 block text-[13px] font-semibold">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
              className="w-full rounded-md border border-neutral-200 px-4 py-3 text-[14.5px] focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
              {...register('email')}
            />
            {errors.email && (
              <p id="email-error" className="mt-1.5 text-[12.5px] text-danger">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="mb-6">
            <label htmlFor="password" className="mb-2 block text-[13px] font-semibold">
              Senha
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              className="w-full rounded-md border border-neutral-200 px-4 py-3 text-[14.5px] focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20"
              {...register('password')}
            />
            {errors.password && (
              <p className="mt-1.5 text-[12.5px] text-danger">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" variant="primary" className="w-full" loading={isSubmitting}>
            Entrar
          </Button>

          <p className="mt-6 text-center text-[13.5px] text-neutral-600">
            Ainda não tem conta?{' '}
            <Link href="/cadastro" className="font-semibold text-gold-700">
              Criar conta gratuita
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}
