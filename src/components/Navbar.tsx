// src/components/Navbar.tsx
'use client';

import Link from 'next/link';
import { LayoutDashboard, History, Settings } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/historico', label: 'Histórico', icon: History },
    { href: '/configuracoes', label: 'Configurações', icon: Settings },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 bg-zinc-800/50 backdrop-blur-sm border-b border-zinc-700 h-16 z-50">
      <nav className="container mx-auto h-full flex items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold text-white">
          My<span className="text-blue-400">Ticket</span>
        </Link>
        <div className="flex items-center gap-4">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-500 text-white'
                    : 'text-zinc-400 hover:bg-zinc-700 hover:text-white'
                }`}
              >
                <link.icon size={16} />
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}