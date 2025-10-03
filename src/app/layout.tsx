import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TicketProvider } from "@/context/TicketContext";
import { Toaster } from "react-hot-toast";

import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "My Ticket",
  description: "Seu dashboard pessoal para gerenciamento de tickets.",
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

          <main className="container mx-auto pt-20 px-4">{children}</main>

          <Toaster position="bottom-right" />
        </TicketProvider>
      </body>
    </html>
  );
}
