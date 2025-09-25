'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTickets } from '@/context/TicketContext';
import { type Ticket } from '@/context/TicketContext';
import { motion } from 'framer-motion';
import { Trash2, Edit, Check, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function HistoryPage() {
  const { tickets, deleteTicket, updateTicket } = useTickets();
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);
  const [editingTicket, setEditingTicket] = useState<{ uniqueId: string; newId: string } | null>(null);

  const sortedTickets = useMemo(() => {
    if (!tickets) return [];
    const grouped = tickets.reduce((acc, ticket) => {
      const dateKey = new Date(ticket.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
      if (!acc[dateKey]) { acc[dateKey] = []; }
      acc[dateKey].push(ticket);
      return acc;
    }, {} as Record<string, Ticket[]>);
    return Object.entries(grouped).sort(([dateA], [dateB]) => {
      const dateObjA = tickets.find(t => new Date(t.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) === dateA)?.timestamp;
      const dateObjB = tickets.find(t => new Date(t.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) === dateB)?.timestamp;
      return new Date(dateObjB!).getTime() - new Date(dateObjA!).getTime();
    });
  }, [tickets]);

  const handleStartEdit = (ticket: Ticket) => { setEditingTicket({ uniqueId: ticket.uniqueId, newId: ticket.id }); };
  const handleCancelEdit = () => { setEditingTicket(null); };
  const handleSaveEdit = () => {
    if (editingTicket && editingTicket.newId.trim()) {
      updateTicket(editingTicket.uniqueId, editingTicket.newId.trim());
      setEditingTicket(null);
    } else {
      toast.error("O número do ticket não pode ficar vazio.");
    }
  };

  const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } };
  
  if (!isMounted) { return <div className="text-center p-8 text-zinc-400">Carregando histórico...</div>; }

  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-100">Histórico de Tickets</h1>
        <p className="text-zinc-400 mt-1">Visualize, edite ou remova os tickets registrados.</p>
      </header>
      
      {tickets.length === 0 ? (
        <div className="text-center p-8 bg-zinc-800 rounded-lg"><p className="text-zinc-400">Nenhum ticket registrado ainda.</p></div>
      ) : (
        <motion.div className="space-y-8" variants={containerVariants} initial="hidden" animate="visible">
          {sortedTickets.map(([date, dateTickets]) => (
            <motion.section key={date} variants={itemVariants} className="bg-zinc-800 p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-semibold text-blue-400 mb-4 border-b border-zinc-700 pb-2">{date}</h2>
              <ul className="space-y-3">
                {dateTickets.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((ticket) => (
                  <motion.li key={ticket.uniqueId} variants={itemVariants} className="flex items-center justify-between bg-zinc-900 p-3 rounded-md">
                    {editingTicket?.uniqueId === ticket.uniqueId ? (
                      <input
                        type="text"
                        // ✨ MUDANÇA 1: Protegendo a leitura do valor
                        value={editingTicket?.newId || ''}
                        // ✨ MUDANÇA 2: Usando o updater do `setState` para mais segurança
                        onChange={(e) => {
                          setEditingTicket(prev => 
                            prev ? { ...prev, newId: e.target.value } : null
                          );
                        }}
                        className="bg-zinc-700 border border-zinc-600 rounded-md px-2 py-1 text-zinc-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        autoFocus
                      />
                    ) : (
                      <span className="text-zinc-300 font-mono">{ticket.id}</span>
                    )}
                    <div className="flex items-center space-x-3">
                      {editingTicket?.uniqueId === ticket.uniqueId ? (
                        <>
                          <button onClick={handleSaveEdit} className="text-green-500 hover:text-green-400 transition-colors"><Check size={20} /></button>
                          <button onClick={handleCancelEdit} className="text-red-500 hover:text-red-400 transition-colors"><X size={20} /></button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => handleStartEdit(ticket)} className="text-zinc-400 hover:text-yellow-500 transition-colors"><Edit size={20} /></button>
                          <button onClick={() => deleteTicket(ticket.uniqueId)} className="text-zinc-400 hover:text-red-500 transition-colors"><Trash2 size={20} /></button>
                        </>
                      )}
                    </div>
                  </motion.li>
                ))}
              </ul>
            </motion.section>
          ))}
        </motion.div>
      )}
    </div>
  );
}