import type { Metadata } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-fraunces',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://institutogarciamarques.com'),
  title: {
    default: 'Instituto Garcia Marques™ | Desenvolvimento Humano e Transformação',
    template: '%s | Instituto Garcia Marques™',
  },
  description:
    'O primeiro instituto brasileiro 100% focado em desenvolvimento do potencial humano. Descubra seu perfil no Sistema Operacional Humano™.',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Instituto Garcia Marques™',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="font-body text-neutral-950 bg-white antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[999] focus:bg-gold-500 focus:text-primary-950 focus:px-4 focus:py-2 focus:rounded-md"
        >
          Pular para o conteúdo principal
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
