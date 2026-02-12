import type { Metadata } from 'next';
import Header from '@/components/Header';
import './globals.css';

export const metadata: Metadata = {
  title: 'BenefitsFound - Discover Benefits You Qualify For',
  description: 'Stop leaving money on the table. Find every benefit you qualify for with our comprehensive screening tool.',
  keywords: 'senior benefits, government assistance, Medicare, Social Security, SNAP, benefits screening',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="min-h-screen bg-light-gray">
          {children}
        </main>
      </body>
    </html>
  );
}