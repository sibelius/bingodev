import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { SITE_URL } from '@/lib/site';
import Offline from '@/components/Offline';
import './globals.css';

const barlow = localFont({
  src: [
    { path: '../assets/fonts/barlow-condensed-latin-600-normal.woff', weight: '600' },
    { path: '../assets/fonts/barlow-condensed-latin-800-normal.woff', weight: '800' },
  ],
  variable: '--barlow',
});

const description = '30 cartelas de bingo pra Dev, founder e brasileiro. Marque o que já aconteceu com você e poste o resultado';
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Bingo Dev', template: '%s' },
  description,
  openGraph: { siteName: 'Bingo Dev', locale: 'pt_BR', type: 'website', title: 'Bingo Dev', description, images: [{ url: '/api/img/dev-2026/1-9zldr?f=wide', width: 1200, height: 630 }] },
  appleWebApp: { title: 'Bingo Dev' },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={barlow.variable}>
      <body>{children}<Offline /></body>
    </html>
  );
}
