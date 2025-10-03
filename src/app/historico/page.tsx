'use client';

import { useState, useEffect } from 'react';
import { useTickets } from '@/context/TicketContext';
import { type Ticket as TicketType } from '@/context/TicketContext';
import { motion } from 'framer-motion';
import { Pencil, Trash2, Check, X, Star } from 'lucide-react';

export default function HistoryPage() {
  const { tickets, deleteTicket, updateTicket, toggleFollowTicket } = useTickets();
  const [editingTimestamp, setEditingTimestamp] = useState<string | null>(null);
  const [newTicketId, setNewTicketId] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  
  useEffect(() => { setIsMounted(true) }, []);

  const groupedTickets = tickets.reduce((acc: { [key: string]: TicketType[] }, ticket) => {
    if (!ticket || !ticket.timestamp) {
      return acc;
    }
    const date = ticket.timestamp.split('T')[0];
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(ticket);
    return acc;
  }, {});

  const sortedDates = Object.keys(groupedTickets).sort((a, b) => b.localeCompare(a));

  const handleEditClick = (ticket: TicketType) => {
    setEditingTimestamp(ticket.timestamp);
    setNewTicketId(ticket.id);
  };

  const handleUpdate = () => {
    if (!editingTimestamp || !newTicketId.trim()) return;
    updateTicket(editingTimestamp, newTicketId.trim());
    setEditingTimestamp(null);
    setNewTicketId('');
  };

  const handleCancel = () => {
    setEditingTimestamp(null);
    setNewTicketId('');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });
  };

  if (!isMounted) { 
    return <p className="text-white text-center mt-8">Carregando histórico...</p>; 
  }

  return (
    <section>
      <h1 className="text-3xl font-bold mb-8 text-white">Histórico de Tickets</h1>

      {sortedDates.length === 0 ? (
        <p className="text-zinc-400">Nenhum ticket registrado ainda.</p>
      ) : (
        <div className="space-y-8">
          {sortedDates.map((date) => (
            <motion.div
              key={date}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-zinc-800 p-4 sm:p-6 rounded-xl shadow-lg"
            >
              <h2 className="text-xl font-semibold mb-3 border-b border-zinc-700 pb-2 text-zinc-100">
                {formatDate(date)} - <span className="text-blue-400">{groupedTickets[date].length} tickets</span>
              </h2>
              <ul className="space-y-2">
                {groupedTickets[date].map((ticket, index) => (
                  <motion.li
                    key={ticket.uniqueId}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="flex justify-between items-center p-2 rounded-lg transition-colors hover:bg-zinc-700"
                  >
                    {editingTimestamp === ticket.timestamp ? (
                      <div className="flex w-full gap-2 items-center">
                        <input 
                          type="text"
                          value={newTicketId}
                          onChange={(e) => setNewTicketId(e.target.value)}
                          className="flex-grow p-2 bg-zinc-900 border border-zinc-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
                          autoFocus
                          onKeyDown={(e) => e.key === 'Enter' && handleUpdate()}
                        />
                        <button onClick={handleUpdate} className="p-2 text-green-400 hover:bg-zinc-600 rounded-full"><Check size={20} /></button>
                        <button onClick={handleCancel} className="p-2 text-red-400 hover:bg-zinc-600 rounded-full"><X size={20} /></button>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-col">
                          <span className="font-medium text-zinc-100">Ticket: {ticket.id}</span>
                          <span className="text-sm text-zinc-400">
                            {new Date(ticket.timestamp).toLocaleTimeString('pt-BR')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => toggleFollowTicket(ticket.uniqueId)} 
                            className={`p-2 rounded-full transition-colors ${
                              ticket.isFollowed 
                                ? 'text-yellow-400 hover:bg-zinc-700' 
                                : 'text-zinc-500 hover:text-yellow-400 hover:bg-zinc-700'
                            }`}
                            title={ticket.isFollowed ? 'Remover de Acompanhamentos' : 'Adicionar aos Acompanhamentos'}
                          >
                            <Star size={18} fill={ticket.isFollowed ? 'currentColor' : 'none'} />
                          </button>
                          <button onClick={() => handleEditClick(ticket)} className="p-2 text-zinc-400 hover:text-blue-400 hover:bg-zinc-700 rounded-full transition-colors">
                            <Pencil size={18} />
                          </button>
                          <button onClick={() => deleteTicket(ticket.timestamp)} className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-700 rounded-full transition-colors">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </>
                    )}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}