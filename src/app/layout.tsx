import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { TicketProvider } from '@/context/TicketContext';
import Navbar from '@/components/Navbar'; // Supondo que você tenha um Navbar
import { Toaster } from 'react-hot-toast'; // Importe o Toaster

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'My Ticket',
  description: 'Seu dashboard pessoal para gerenciamento de tickets.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-zinc-900`}
        suppressHydrationWarning
      >
        <TicketProvider>
          <Navbar />
          
          <main className="container mx-auto pt-20 px-4">
            {children}
          </main>
          
          {/* ✅ GARANTA QUE O TOASTER ESTEJA AQUI */}
          {/* Ele será o responsável por exibir todas as notificações */}
          <Toaster position="top-center" toastOptions={{
            style: { background: '#27272a', color: '#e4e4e7', border: '1px solid #3f3f46' },
          }}/>
        </TicketProvider>
      </body>
    </html>
  );
}