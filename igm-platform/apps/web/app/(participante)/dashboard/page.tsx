'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface AssessmentHistoryItem {
  id: string;
  createdAt: string;
  result?: { overallScore: number };
}

function Widget({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="text-[14.5px] font-bold">{title}</h4>
        {action}
      </div>
      {children}
    </div>
  );
}

function WidgetSkeleton() {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-6">
      <div className="mb-4 h-4 w-1/3 animate-pulse rounded bg-neutral-100" />
      <div className="mb-2 h-3 w-full animate-pulse rounded bg-neutral-100" />
      <div className="h-3 w-2/3 animate-pulse rounded bg-neutral-100" />
    </div>
  );
}

export default function DashboardPage() {
  const { data: history, isLoading, isError } = useQuery<AssessmentHistoryItem[]>({
    queryKey: ['assessment-history'],
    queryFn: () => api.get('/assessments/me/history'),
  });

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[250px_1fr]">
      <aside className="hidden flex-col bg-primary-950 p-6 text-white/70 md:flex">
        <span className="mb-8 font-display text-[15.5px] font-semibold text-white">
          Instituto Garcia Marques™
        </span>
        <nav className="flex flex-col gap-1 text-[13.5px]">
          {['Dashboard', 'Minha Jornada™', 'Meus Programas™', 'SOH Assessment™', 'Mapa Estratégico™', 'Protocolos™', 'Diário™', 'Agenda™', 'Certificados™'].map((item, i) => (
            <a
              key={item}
              href="#"
              className={`rounded-md px-3 py-2.5 font-medium ${i === 0 ? 'bg-gold-500/15 text-gold-400' : 'hover:bg-white/5 hover:text-white'}`}
            >
              {item}
            </a>
          ))}
        </nav>
      </aside>

      <main className="p-8 md:p-10">
        <header className="mb-8">
          <h1 className="font-display text-2xl font-semibold">Bom dia 👋</h1>
          <p className="text-[13.5px] text-neutral-600">
            Acompanhe sua evolução no Sistema Operacional Humano™.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Widget title="Histórico de SOH Assessment™" action={<a href="/assessment" className="text-[12.5px] font-semibold text-gold-700">Nova avaliação →</a>}>
            {isLoading && <WidgetSkeleton />}

            {isError && (
              <p className="text-[13.5px] text-danger">
                Não foi possível carregar seu histórico agora. Tente novamente em instantes.
              </p>
            )}

            {!isLoading && !isError && history?.length === 0 && (
              <div className="py-6 text-center">
                <p className="mb-3 text-[13.5px] text-neutral-500">
                  Você ainda não fez seu SOH Assessment™.
                </p>
                <a href="/assessment" className="text-[13.5px] font-semibold text-gold-700">
                  Fazer agora →
                </a>
              </div>
            )}

            {!isLoading && !isError && history && history.length > 0 && (
              <ul className="flex flex-col gap-3">
                {history.map((h) => (
                  <li key={h.id} className="flex items-center justify-between border-t border-neutral-100 pt-3 first:border-0 first:pt-0">
                    <span className="text-[13.5px]">{new Date(h.createdAt).toLocaleDateString('pt-BR')}</span>
                    <span className="text-[13.5px] font-semibold text-gold-700">
                      {h.result ? `${Math.round(h.result.overallScore)}%` : 'Processando...'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Widget>

          <Widget title="Próximos passos">
            <ul className="flex flex-col gap-3 text-[13.5px]">
              <li className="flex items-center gap-3 border-t border-neutral-100 pt-3 first:border-0 first:pt-0">
                <span className="h-2 w-2 rounded-full bg-gold-500" /> Explorar Protocolos™ recomendados
              </li>
              <li className="flex items-center gap-3 border-t border-neutral-100 pt-3">
                <span className="h-2 w-2 rounded-full bg-gold-500" /> Ver Programas™ compatíveis com seu perfil
              </li>
            </ul>
          </Widget>
        </div>
      </main>
    </div>
  );
}
