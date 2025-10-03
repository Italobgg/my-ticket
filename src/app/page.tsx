"use client";

import { useState, FormEvent, useEffect } from "react";
import { useTickets } from "@/context/TicketContext";
import { Toaster, toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { Star, X, Calendar, Ticket as TicketIcon } from "lucide-react";

const formatDateForInput = (date: Date) => {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function HomePage() {
  const { tickets, addTicket, dailyGoal, toggleFollowTicket } = useTickets();
  const [ticketId, setTicketId] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isMounted, setIsMounted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const ticketsDoDiaSelecionado = tickets.filter(
    (ticket) =>
      new Date(ticket.timestamp).toDateString() === selectedDate.toDateString()
  );

  const progressPercentage =
    dailyGoal > 0 ? (ticketsDoDiaSelecionado.length / dailyGoal) * 100 : 0;
  const visualProgress = Math.min(progressPercentage, 100);
  const progressBarColor =
    progressPercentage >= 100 ? "bg-yellow-400" : "bg-green-500";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting || !ticketId.trim()) return;

    try {
      setIsSubmitting(true);
      const wasAdded = addTicket(ticketId.trim(), selectedDate);

      if (wasAdded) {
        setTicketId("");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateString = e.target.value;
    const dateInUTC = new Date(dateString);
    const dateInLocal = new Date(
      dateInUTC.getTime() + dateInUTC.getTimezoneOffset() * 60000
    );
    setSelectedDate(dateInLocal);
  };

  const followedTickets = tickets.filter((ticket) => ticket.isFollowed);

  if (!isMounted) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <main className="lg:col-span-2 space-y-8">
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#27272a",
              color: "#e4e4e7",
              border: "1px solid #3f3f46",
            },
          }}
        />
        <header>
          <div className="flex flex-wrap justify-between items-baseline gap-4">
            <h1 className="text-3xl font-bold text-zinc-100">Dashboard</h1>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400 pointer-events-none" />
              <input
                id="date"
                type="date"
                value={formatDateForInput(selectedDate)}
                onChange={handleDateChange}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-md pl-10 pr-2 py-2 text-zinc-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-zinc-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-lg font-semibold text-zinc-400">
              Tickets na Data
            </h2>
            <p className="text-4xl font-bold text-blue-400">
              {ticketsDoDiaSelecionado.length}
            </p>
          </div>
          <div className="bg-zinc-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-lg font-semibold text-zinc-400">Meta Diária</h2>
            <p className="text-4xl font-bold text-zinc-300">{dailyGoal}</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-zinc-800 p-6 rounded-lg shadow-lg"
        >
          <label
            htmlFor="ticketId"
            className="block text-sm font-medium text-zinc-300 mb-1"
          >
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
              disabled={isSubmitting}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-md pl-10 pr-4 py-2 text-zinc-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition disabled:opacity-50"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md transition-colors duration-200 disabled:bg-zinc-600 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Salvando..." : "Salvar Ticket"}
          </button>
        </form>

        <section className="bg-zinc-800 p-6 rounded-lg shadow-lg">
          <div className="flex justify-between items-center text-zinc-300">
            <h2 className="text-xl font-semibold">Progresso do Dia</h2>
            <span className="font-semibold">
              {ticketsDoDiaSelecionado.length} / {dailyGoal}
            </span>
          </div>
          <div className="w-full bg-zinc-700 rounded-full h-2.5 mt-3">
            <motion.div
              className={`${progressBarColor} h-2.5 rounded-full`}
              animate={{ width: `${visualProgress}%` }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
          </div>
        </section>
      </main>

      <aside>
        <div className="bg-zinc-800 p-6 rounded-lg shadow-lg sticky top-24">
          <div className="flex items-center gap-2 mb-4">
            <Star className="text-yellow-500" />
            <h2 className="text-xl font-bold text-zinc-100">Acompanhamentos</h2>
          </div>
          {followedTickets.length > 0 ? (
            <ul className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
              {followedTickets.map((ticket) => (
                <motion.li
                  key={ticket.uniqueId}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="flex justify-between items-center bg-zinc-900 p-3 rounded-lg border border-zinc-700"
                >
                  <div className="flex flex-col">
                    <span className="font-semibold text-zinc-100">
                      {ticket.id}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {new Date(ticket.timestamp).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  <button
                    onClick={() => toggleFollowTicket(ticket.uniqueId)}
                    className="p-1 text-zinc-400 hover:text-red-500"
                    title="Remover de Acompanhamentos"
                  >
                    <X size={16} />
                  </button>
                </motion.li>
              ))}
            </ul>
          ) : (
            <p className="text-zinc-400 text-sm mt-4">
              Marque um ticket com uma estrela ★ no histórico para acompanhá-lo
              aqui.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
