import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Soroi',
    short_name: 'Soroi',
    description: 'Card collection checklist',
    start_url: '/',
    display: 'standalone',
    background_color: '#EAF2F1',
    theme_color: '#EAF2F1',
    icons: [
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}