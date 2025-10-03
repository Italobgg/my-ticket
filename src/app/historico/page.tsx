"use client";

import { useState, useEffect } from "react";
import { useTickets } from "@/context/TicketContext";
import { type Ticket as TicketType } from "@/context/TicketContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Pencil,
  Trash2,
  Check,
  X,
  Star,
  ChevronDown,
  FileDown,
  Copy,
} from "lucide-react";
import { exportToCsv } from "@/lib/utils/utils";
import { toast } from "react-hot-toast";

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("pt-BR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
};

export default function HistoryPage() {
  const { tickets, deleteTicket, updateTicket, toggleFollowTicket } =
    useTickets();
  const [editingTimestamp, setEditingTimestamp] = useState<string | null>(null);
  const [newTicketId, setNewTicketId] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const [openDates, setOpenDates] = useState<string[]>([]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const groupedTickets = tickets.reduce(
    (acc: { [key: string]: TicketType[] }, ticket) => {
      if (!ticket || !ticket.timestamp) return acc;
      const date = ticket.timestamp.split("T")[0];
      if (!acc[date]) acc[date] = [];
      acc[date].push(ticket);
      return acc;
    },
    {}
  );

  const sortedDates = Object.keys(groupedTickets).sort((a, b) =>
    b.localeCompare(a)
  );

  const toggleDateSection = (date: string) => {
    setOpenDates((prevOpenDates) =>
      prevOpenDates.includes(date)
        ? prevOpenDates.filter((d) => d !== date)
        : [...prevOpenDates, date]
    );
  };

  const handleCopy = (ticketsToCopy: TicketType[]) => {
    if (ticketsToCopy.length === 0) return;

    const ticketIds = ticketsToCopy.map((ticket) => ticket.id).join("\n");
    navigator.clipboard
      .writeText(ticketIds)
      .then(() => {
        toast.success("Tickets copiados para a área de transferência!");
      })
      .catch((err) => {
        toast.error("Não foi possível copiar os tickets.");
        console.error("Erro ao copiar:", err);
      });
  };

  const handleEditClick = (ticket: TicketType) => {
    setEditingTimestamp(ticket.timestamp);
    setNewTicketId(ticket.id);
  };

  const handleUpdate = () => {
    if (!editingTimestamp || !newTicketId.trim()) return;
    updateTicket(editingTimestamp, newTicketId.trim());
    setEditingTimestamp(null);
    setNewTicketId("");
  };

  const handleCancel = () => {
    setEditingTimestamp(null);
    setNewTicketId("");
  };

  if (!isMounted) {
    return (
      <p className="text-white text-center mt-8">Carregando histórico...</p>
    );
  }

  return (
    <section>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Histórico de Tickets</h1>
        <div className="flex gap-4">
          <button
            onClick={() => setOpenDates(sortedDates)}
            className="text-sm text-zinc-400 hover:text-white transition-colors"
          >
            Expandir Tudo
          </button>
          <button
            onClick={() => setOpenDates([])}
            className="text-sm text-zinc-400 hover:text-white transition-colors"
          >
            Recolher Tudo
          </button>
        </div>
      </div>

      {sortedDates.length === 0 ? (
        <p className="text-zinc-400 text-center mt-8">
          Nenhum ticket registrado ainda.
        </p>
      ) : (
        <div className="space-y-4">
          {sortedDates.map((date) => {
            const isOpen = openDates.includes(date);
            return (
              <motion.div
                key={date}
                layout
                className="bg-zinc-800 rounded-xl shadow-lg overflow-hidden"
              >
                <button
                  onClick={() => toggleDateSection(date)}
                  className="w-full flex justify-between items-center p-4 sm:p-6 text-left hover:bg-zinc-700/50 transition-colors"
                >
                  <h2 className="text-xl font-semibold text-zinc-100">
                    {formatDate(date)} -{" "}
                    <span className="text-blue-400">
                      {groupedTickets[date].length} tickets
                    </span>
                  </h2>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronDown className="text-zinc-400" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="border-t border-zinc-700"
                    >
                      <div className="flex gap-2 p-4 sm:p-6 pb-0">
                        <button
                          onClick={() =>
                            exportToCsv(groupedTickets[date], date)
                          }
                          className="flex items-center gap-2 text-sm bg-zinc-700 hover:bg-zinc-600 text-zinc-200 px-3 py-2 rounded-md transition-colors"
                        >
                          <FileDown size={16} />
                          Exportar CSV
                        </button>
                        <button
                          onClick={() => handleCopy(groupedTickets[date])}
                          className="flex items-center gap-2 text-sm bg-zinc-700 hover:bg-zinc-600 text-zinc-200 px-3 py-2 rounded-md transition-colors"
                        >
                          <Copy size={16} />
                          Copiar Tickets
                        </button>
                      </div>

                      <ul className="space-y-2 p-4 sm:p-6">
                        {groupedTickets[date].map((ticket, index) => (
                          <motion.li
                            key={ticket.uniqueId}
                            layout
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className="flex justify-between items-center p-2 rounded-lg"
                          >
                            {editingTimestamp === ticket.timestamp ? (
                              <div className="flex w-full gap-2 items-center"></div>
                            ) : (
                              <>
                                <div className="flex flex-col">
                                  <span className="font-medium text-zinc-100">
                                    Ticket: {ticket.id}
                                  </span>
                                  <span className="text-sm text-zinc-400">
                                    {new Date(
                                      ticket.timestamp
                                    ).toLocaleTimeString("pt-BR")}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() =>
                                      toggleFollowTicket(ticket.uniqueId)
                                    }
                                    className={`p-2 rounded-full transition-colors ${
                                      ticket.isFollowed
                                        ? "text-yellow-400 hover:bg-zinc-700"
                                        : "text-zinc-500 hover:text-yellow-400 hover:bg-zinc-700"
                                    }`}
                                    title={
                                      ticket.isFollowed
                                        ? "Remover de Acompanhamentos"
                                        : "Adicionar aos Acompanhamentos"
                                    }
                                  >
                                    <Star
                                      size={18}
                                      fill={
                                        ticket.isFollowed
                                          ? "currentColor"
                                          : "none"
                                      }
                                    />
                                  </button>
                                  <button
                                    onClick={() => handleEditClick(ticket)}
                                    className="p-2 text-zinc-400 hover:text-blue-400 hover:bg-zinc-700 rounded-full transition-colors"
                                  >
                                    <Pencil size={18} />
                                  </button>
                                  <button
                                    onClick={() =>
                                      deleteTicket(ticket.timestamp)
                                    }
                                    className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-700 rounded-full transition-colors"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                </div>
                              </>
                            )}
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
