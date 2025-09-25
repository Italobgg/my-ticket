'use client';

// Adicione useEffect à lista de imports do react
import { useState, useMemo, FormEvent, useEffect } from 'react';
import { useTickets } from '@/context/TicketContext';
import { motion } from 'framer-motion';
import { Calendar, Ticket as TicketIcon } from 'lucide-react';

const getFormattedDate = (date: Date) => {
  return date.toISOString().split('T')[0];
};

export default function DashboardPage() {
  const { tickets, dailyGoal, addTicket } = useTickets();
  const [ticketId, setTicketId] = useState('');
  const [selectedDate, setSelectedDate] = useState(getFormattedDate(new Date()));

  // ✨ 1. Adicione o estado para controlar a montagem no cliente
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const ticketsTodayCount = useMemo(() => {
    const targetDate = new Date(selectedDate).toDateString();
    return tickets.filter(
      (ticket) => new Date(ticket.timestamp).toDateString() === targetDate
    ).length;
  }, [tickets, selectedDate]);

  const progressPercentage = dailyGoal > 0 ? (ticketsTodayCount / dailyGoal) * 100 : 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!ticketId.trim()) {
      alert('Por favor, insira o número do ticket.');
      return;
    }
    const dateWithTimezone = new Date(selectedDate).toISOString();
    addTicket(ticketId.trim(), dateWithTimezone);
    setTicketId('');
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-2xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-100">Registrar Ticket</h1>
        <p className="text-zinc-400 mt-1">Adicione um novo ticket resolvido para a data selecionada.</p>
      </header>

      {/* Formulário de Inserção (não precisa de alteração) */}
      <form 
        onSubmit={handleSubmit} 
        className="bg-zinc-800 p-6 rounded-lg shadow-lg mb-8"
      >
        {/* ... (conteúdo do form permanece o mesmo) ... */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="ticketId" className="block text-sm font-medium text-zinc-300 mb-1">
              Número do Ticket
            </label>
            <div className="relative">
              <TicketIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                id="ticketId"
                type="text"
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
                placeholder="Ex: 12345678"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-md pl-10 pr-4 py-2 text-zinc-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>
          </div>
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-zinc-300 mb-1">
              Data
            </label>
            <div className="relative">
               <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
               <input
                id="date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-md pl-10 pr-2 py-2 text-zinc-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>
          </div>
        </div>
        <button 
          type="submit" 
          className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200"
        >
          Salvar Ticket
        </button>
      </form>

      {/* Seção de Progresso */}
      <section className="bg-zinc-800 p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-semibold text-zinc-100">Progresso do Dia</h2>
        
        {/* ✨ 2. Renderização condicional da área de progresso */}
        {!isMounted ? (
          <div className="text-center text-zinc-400 pt-4">Carregando...</div>
        ) : (
          <>
            <div className="flex justify-between items-center mt-3 mb-2 text-zinc-300">
              <span>Tickets Resolvidos</span>
              <span className="font-semibold">{ticketsTodayCount} / {dailyGoal}</span>
            </div>
            <div className="w-full bg-zinc-700 rounded-full h-2.5">
              <motion.div
                className="bg-green-500 h-2.5 rounded-full"
                // A animação agora pode ser mais simples
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
}