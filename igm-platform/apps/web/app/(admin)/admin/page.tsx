'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

interface PlatformStats {
  activeUsers: number;
  enrollmentsThisMonth: number;
  totalRevenueCents: number;
}
interface AdminUser {
  id: string;
  email: string;
  profile?: { fullName: string };
  roles: { role: { name: string } }[];
}
interface UsersResponse {
  items: AdminUser[];
  total: number;
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-5">
      <p className="mb-2 text-[12px] text-neutral-400">{label}</p>
      <p className="font-display text-[28px] font-semibold">{value}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data: stats, isLoading: loadingStats } = useQuery<PlatformStats>({
    queryKey: ['admin-stats'],
    queryFn: () => api.get('/admin/users/stats'),
  });

  const { data: users, isLoading: loadingUsers } = useQuery<UsersResponse>({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/admin/users?take=10'),
  });

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[250px_1fr]">
      <aside className="hidden flex-col bg-primary-950 p-6 text-white/70 md:flex">
        <span className="mb-8 font-display text-[15.5px] font-semibold text-white">Admin™</span>
        <nav className="flex flex-col gap-1 text-[13.5px]">
          {['Visão Geral', 'Usuários', 'Cursos e Trilhas', 'Certificados', 'Relatórios', 'Financeiro'].map((item, i) => (
            <a key={item} href="#" className={`rounded-md px-3 py-2.5 font-medium ${i === 0 ? 'bg-gold-500/15 text-gold-400' : 'hover:bg-white/5 hover:text-white'}`}>
              {item}
            </a>
          ))}
        </nav>
      </aside>

      <main className="p-8 md:p-10">
        <header className="mb-8">
          <h1 className="font-display text-2xl font-semibold">Visão Geral da Plataforma</h1>
          <p className="text-[13.5px] text-neutral-600">Painel Administrativo™ — dados consolidados do ecossistema.</p>
        </header>

        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3">
          <Kpi label="Usuários ativos" value={loadingStats ? '—' : String(stats?.activeUsers ?? 0)} />
          <Kpi label="Matrículas no mês" value={loadingStats ? '—' : String(stats?.enrollmentsThisMonth ?? 0)} />
          <Kpi
            label="Receita aprovada"
            value={
              loadingStats
                ? '—'
                : ((stats?.totalRevenueCents ?? 0) / 100).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })
            }
          />
        </div>

        <div className="rounded-lg border border-neutral-200 bg-white p-6">
          <h4 className="mb-4 text-[14.5px] font-bold">Usuários recentes</h4>

          {loadingUsers && <p className="text-[13.5px] text-neutral-400">Carregando...</p>}

          {!loadingUsers && users?.items.length === 0 && (
            <p className="text-[13.5px] text-neutral-400">Nenhum usuário cadastrado ainda.</p>
          )}

          {!loadingUsers && users && users.items.length > 0 && (
            <table className="w-full border-collapse text-[13.5px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-neutral-400">
                  <th className="border-b border-neutral-200 pb-2">Nome</th>
                  <th className="border-b border-neutral-200 pb-2">E-mail</th>
                  <th className="border-b border-neutral-200 pb-2">Papel</th>
                </tr>
              </thead>
              <tbody>
                {users.items.map((u) => (
                  <tr key={u.id}>
                    <td className="border-b border-neutral-100 py-3">{u.profile?.fullName ?? '—'}</td>
                    <td className="border-b border-neutral-100 py-3">{u.email}</td>
                    <td className="border-b border-neutral-100 py-3">
                      {u.roles.map((r) => r.role.name).join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
