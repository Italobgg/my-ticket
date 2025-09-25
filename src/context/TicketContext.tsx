'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useLocalStorage } from '@/lib/hooks/useLocalStorage';
import { toast } from 'react-hot-toast';

// 1. Definir o tipo (interface) do nosso ticket
export interface Ticket {
  id: string;
  timestamp: string;
  uniqueId: string;
}

// 2. Definir os tipos para as props do contexto
interface TicketContextType {
  tickets: Ticket[];
  dailyGoal: number;
  addTicket: (id: string, date: string) => void;
  deleteTicket: (uniqueId: string) => void;
  updateTicket: (uniqueId: string, newId: string) => void;
  setDailyGoal: (goal: number) => void;
}

// 3. Criar o Contexto
const TicketContext = createContext<TicketContextType | undefined>(undefined);

// 4. Criar o Provider (Componente que vai envolver a aplicação)
export function TicketProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useLocalStorage<Ticket[]>('tickets', []);
  const [dailyGoal, setDailyGoal] = useLocalStorage<number>('dailyGoal', 10);

  const addTicket = (id: string, date: string) => {
    const ticketDate = new Date(date).toDateString();
    const isDuplicate = tickets.some(ticket => 
        ticket.id === id && new Date(ticket.timestamp).toDateString() === ticketDate
    );

    if (isDuplicate) {
      toast.error(`Ticket "${id}" já foi adicionado hoje.`);
      return;
    }

    const newTicket: Ticket = {
      id,
      timestamp: new Date(date).toISOString(),
      uniqueId: crypto.randomUUID(),
    };

    setTickets((prevTickets: Ticket[]) => [...prevTickets, newTicket]); // ✨ CORREÇÃO AQUI
    toast.success('Ticket adicionado!');
  };

  const deleteTicket = (uniqueId: string) => {
    // ✨ CORREÇÃO AQUI: adicionamos os tipos para prevTickets e ticket
    setTickets((prevTickets: Ticket[]) => 
      prevTickets.filter((ticket: Ticket) => ticket.uniqueId !== uniqueId)
    );
    toast.success('Ticket removido.');
  };

  const updateTicket = (uniqueId: string, newId: string) => {
    // ✨ CORREÇÃO AQUI: adicionamos os tipos para prevTickets e ticket
    setTickets((prevTickets: Ticket[]) => 
      prevTickets.map((ticket: Ticket) => 
        ticket.uniqueId === uniqueId ? { ...ticket, id: newId } : ticket
      )
    );
    toast.success('Ticket atualizado!');
  };

  const value = {
    tickets,
    dailyGoal,
    addTicket,
    deleteTicket,
    updateTicket,
    setDailyGoal,
  };

  return (
    <TicketContext.Provider value={value}>
      {children}
    </TicketContext.Provider>
  );
}

// 5. Criar um hook customizado para facilitar o uso do contexto
export function useTickets() {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error('useTickets must be used within a TicketProvider');
  }
  return context;
}