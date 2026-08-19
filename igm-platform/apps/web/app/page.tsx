import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Instituto Garcia Marques™ | Desenvolvimento Humano e Transformação',
  description:
    'O primeiro instituto brasileiro 100% focado em desenvolvimento do potencial humano. Descubra seu perfil no Sistema Operacional Humano™ gratuitamente.',
  alternates: { canonical: '/' },
};

const stats = [
  { value: '5+', label: 'Anos de Experiência Validada' },
  { value: '1000+', label: 'Vidas Transformadas' },
  { value: '95%', label: 'Taxa de Satisfação' },
  { value: '100%', label: 'Focados em Resultados' },
];

export default function HomePage() {
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Instituto Garcia Marques™',
    url: 'https://institutogarciamarques.com',
    description: 'Instituto brasileiro de desenvolvimento humano e transformação consciente.',
  };

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-[#101B31] to-primary-800 pt-32 pb-20 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <p className="mb-5 flex items-center gap-2 text-[13px] font-bold uppercase tracking-widest text-gold-500">
            Sim, você pode.
          </p>
          <h1 className="max-w-3xl font-display text-[clamp(38px,5.5vw,64px)] font-semibold leading-[1.1]">
            O primeiro instituto brasileiro dedicado ao{' '}
            <em className="text-gold-400 not-italic">potencial humano</em>.
          </h1>
          <p className="mt-6 max-w-xl text-[19px] leading-relaxed text-white/70">
            Transforme paradigmas. Desperte seu potencial ilimitado. Torne-se quem você é capaz
            de ser — com método, ciência e propósito.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/assessment">
              <Button variant="primary" size="lg">
                Fazer meu SOH Assessment™
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </Link>
            <Link href="/metodo">
              <Button
                variant="outline"
                size="lg"
                className="border-white/30 text-white hover:border-white"
              >
                Conhecer o Método™
              </Button>
            </Link>
          </div>

          <dl className="mt-16 grid max-w-3xl grid-cols-2 gap-8 border-t border-white/10 pt-9 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-3xl font-semibold text-gold-400">{s.value}</dd>
                <p className="text-[13px] text-white/55">{s.label}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-[13px] font-bold uppercase tracking-widest text-gold-700">
            O desafio
          </p>
          <h2 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">
            Por que o esforço nem sempre gera os resultados que você merece?
          </h2>
          <p className="mt-4 text-neutral-600">
            A maioria das pessoas opera no modo automático — repetindo padrões de pensamento
            que geram os mesmos resultados, mesmo com esforço redobrado.
          </p>
        </div>
      </section>

      <section className="bg-cream py-24">
        <div className="mx-auto max-w-4xl rounded-2xl bg-gradient-to-br from-primary-950 to-[#182543] p-10 text-center text-white sm:p-16">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-gold-500/15 px-4 py-1.5 text-[12.5px] font-bold uppercase tracking-wide text-gold-400">
            Gratuito · 5 minutos
          </span>
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">
            Descubra seu perfil no Sistema Operacional Humano™
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-white/60">
            Um diagnóstico gratuito que revela seus padrões de pensamento, bloqueios e
            potencial de desenvolvimento — com recomendação personalizada ao final.
          </p>
          <Link href="/assessment" className="mt-8 inline-block">
            <Button variant="primary" size="lg">
              Iniciar meu SOH Assessment™
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
