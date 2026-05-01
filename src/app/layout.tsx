import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import AdminGate from '@/components/AdminGate';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Fleets Admin Console',
  description: 'Protocol management console for Fleets — Real-world asset lending on Solana',
  icons: { icon: '/assets/logo-mark.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <AdminGate>
            <div className="admin-layout">
              <Navbar />
              <main className="admin-main">
                {children}
              </main>
            </div>
          </AdminGate>
        </Providers>
      </body>
    </html>
  );
}
