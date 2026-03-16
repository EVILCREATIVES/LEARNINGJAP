import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navigation from '@/components/Navigation';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'NihongoAI — Learn Japanese',
  description: 'AI-powered Japanese learning app using Minna no Nihongo & Genki',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-gray-950 text-gray-100 min-h-screen">
        <Navigation />
        <main className="pt-16 min-h-screen">{children}</main>
      </body>
    </html>
  );
}
