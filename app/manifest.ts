import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/', start_url: '/', scope: '/', display: 'standalone', lang: 'pt-BR',
    name: 'Bingo Dev', short_name: 'Bingo Dev',
    description: '30 cartelas de bingo pra Dev, founder e brasileiro',
    background_color: '#ffffff', theme_color: '#ffffff',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
