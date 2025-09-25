'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Ticket, LayoutDashboard, History, Settings } from 'lucide-react';

// Estrutura de dados para os links de navegação
const navLinks = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/historico', label: 'Histórico', icon: History },
  { href: '/configuracoes', label: 'Configurações', icon: Settings },
];

export default function Navbar() {
  const pathname = usePathname(); // Hook para pegar a rota atual

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-900/80 backdrop-blur-sm border-b border-zinc-700">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 h-16 flex justify-between items-center">
        {/* Logo/Título */}
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-white">
          <Ticket className="text-blue-400" />
          <span>My Ticket</span>
        </Link>

        {/* Links de Navegação */}
        <ul className="flex items-center space-x-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-zinc-700 text-white'
                      : 'text-zinc-400 hover:bg-zinc-700/50 hover:text-white'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={18} />
                  <span className="hidden sm:inline">{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}