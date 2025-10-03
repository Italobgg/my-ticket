'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useLocalStorage } from '@/lib/hooks/useLocalStorage';
import { toast } from 'react-hot-toast';

export interface Ticket {
  id: string;
  timestamp: string;
  uniqueId: string;
  isFollowed?: boolean;
}

interface TicketContextType {
  tickets: Ticket[];
  addTicket: (id: string, date: Date) => boolean;
  dailyGoal: number;
  setDailyGoal: (goal: number) => void;
  deleteTicket: (timestamp: string) => void;
  updateTicket: (timestamp: string, newId: string) => void;
  toggleFollowTicket: (uniqueId: string) => void;
}

const TicketContext = createContext<TicketContextType | undefined>(undefined);

export function TicketProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useLocalStorage<Ticket[]>('tickets', []);
  const [dailyGoal, setDailyGoal] = useLocalStorage<number>('dailyGoal', 50);

  const addTicket = (id: string, date: Date): boolean => {
    let isDuplicate = false;
    
    setTickets(prevTickets => {
      isDuplicate = prevTickets.some(
        (ticket) =>
          ticket.id === id &&
          new Date(ticket.timestamp).toDateString() === date.toDateString()
      );

      if (isDuplicate) {
        return prevTickets; // Retorna o estado antigo se for duplicado
      }

      const now = new Date();
      const newTimestamp = new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          now.getHours(),
          now.getMinutes(),
          now.getSeconds()
      );
      
      const newTicket: Ticket = {
        id,
        timestamp: newTimestamp.toISOString(),
        uniqueId: crypto.randomUUID(),
        isFollowed: false,
      };

      return [...prevTickets, newTicket].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    });

    return !isDuplicate;
  };

  const deleteTicket = (timestamp: string) => {
    setTickets(tickets.filter(ticket => ticket.timestamp !== timestamp));
    toast.success('Ticket removido!');
  };

  const updateTicket = (timestamp: string, newId: string) => {
    setTickets(
      tickets.map(ticket => 
        ticket.timestamp === timestamp ? { ...ticket, id: newId } : ticket
      )
    );
    toast.success('Ticket atualizado!');
  };

  const toggleFollowTicket = (uniqueId: string) => {
    setTickets(
      tickets.map(ticket =>
        ticket.uniqueId === uniqueId
          ? { ...ticket, isFollowed: !ticket.isFollowed }
          : ticket
      )
    );
  };

  const value = { 
    tickets, 
    addTicket, 
    dailyGoal, 
    setDailyGoal, 
    deleteTicket, 
    updateTicket, 
    toggleFollowTicket,
  };

  return (
    <TicketContext.Provider value={value}>
      {children}
    </TicketContext.Provider>
  );
}

export function useTickets() {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error('useTickets deve ser usado dentro de um TicketProvider');
  }
  return context;
}