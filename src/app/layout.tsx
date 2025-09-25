import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { TicketProvider } from '@/context/TicketContext';
import { Toaster } from 'react-hot-toast';

// 1. Importe o novo componente Navbar
import Navbar from '@/components/Navbar';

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
    <html lang="pt-BR">
      {/* Adicionado bg-zinc-900 para um fundo escuro consistente */}
      <body className={`${inter.className} bg-zinc-900`}>
        <TicketProvider>
          {/* 2. Adicione a Navbar aqui */}
          <Navbar />

          {/* 3. Adicione padding-top ao main */}
          <main className="pt-16">{children}</main>
          
          <Toaster position="bottom-right" />
        </TicketProvider>
      </body>
    </html>
  );
}