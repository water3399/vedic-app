import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Jyotish Mandala',
  description: 'Vedic astrology chart analysis and AI consultation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
