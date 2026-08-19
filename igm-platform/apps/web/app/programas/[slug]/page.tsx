import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface Course {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  priceCents: number;
  level: string | null;
  modules: { id: string; title: string; lessons: { id: string; title: string }[] }[];
}

async function getCourse(slug: string): Promise<Course | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
  const res = await fetch(`${apiUrl}/courses/${slug}`, { next: { revalidate: 3600 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Falha ao carregar o programa.');
  return res.json();
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const course = await getCourse(params.slug);
  if (!course) return { title: 'Programa não encontrado' };
  return {
    title: course.title,
    description: course.description ?? undefined,
    alternates: { canonical: `/programas/${course.slug}` },
    openGraph: { title: course.title, description: course.description ?? undefined },
  };
}

export default async function ProgramaPage({ params }: { params: { slug: string } }) {
  const course = await getCourse(params.slug);
  if (!course) notFound();

  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.description,
    provider: { '@type': 'Organization', name: 'Instituto Garcia Marques™' },
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />

      <nav aria-label="breadcrumb" className="mb-6 text-[13px] text-neutral-400">
        <Link href="/">Home</Link> / <Link href="/programas">Programas™</Link> / {course.title}
      </nav>

      <div className="grid grid-cols-1 gap-12 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">{course.title}</h1>
          <p className="mt-4 text-neutral-600">{course.description}</p>

          <h2 className="mt-10 mb-4 font-display text-xl font-semibold">Conteúdo do programa</h2>
          <div className="flex flex-col gap-3">
            {course.modules.map((m) => (
              <div key={m.id} className="rounded-md border border-neutral-200 p-4">
                <p className="mb-2 text-[14px] font-semibold">{m.title}</p>
                <ul className="flex flex-col gap-1 text-[13.5px] text-neutral-600">
                  {m.lessons.map((l) => (
                    <li key={l.id}>{l.title}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-lg border border-neutral-200 p-8 shadow-sm">
          <p className="mb-1 font-display text-3xl font-semibold">
            {(course.priceCents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
          <p className="mb-6 text-[13px] text-neutral-400">Formato em grupo</p>
          <Link href={`/checkout?courseId=${course.id}`}>
            <Button variant="primary" size="lg" className="w-full">
              Matricular-se agora
            </Button>
          </Link>
        </aside>
      </div>
    </main>
  );
}
