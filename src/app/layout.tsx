import type { Metadata, Viewport } from 'next';
import { Bebas_Neue, Montserrat, Cormorant_Garamond } from 'next/font/google';
import '@/styles/globals.css';

const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const montserrat = Montserrat({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const cormorantGaramond = Cormorant_Garamond({
  weight: ['300', '400'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#000000',
};

export const metadata: Metadata = {
  title: 'Rare Ease — Wear The Rare. Feel The Ease.',
  description: 'Premium streetwear crafted for those who move between worlds. Wear The Rare. Feel The Ease.',
  keywords: ['streetwear', 'luxury fashion', 'premium clothing', 'rare ease'],
  openGraph: {
    title: 'Rare Ease — Wear The Rare. Feel The Ease.',
    description: 'Premium streetwear crafted for those who move between worlds.',
    type: 'website',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Rare Ease — Wear The Rare. Feel The Ease.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rare Ease',
    description: 'Wear The Rare. Feel The Ease.',
    images: ['/og-image.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bebasNeue.variable} ${montserrat.variable} ${cormorantGaramond.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
