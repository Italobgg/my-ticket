'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useTickets } from '@/context/TicketContext';
import { toast } from 'react-hot-toast';
import { Target } from 'lucide-react';

export default function SettingsPage() {
  // 1. Acessa a meta atual e a função para atualizá-la do contexto
  const { dailyGoal, setDailyGoal } = useTickets();

  // 2. Estado local para controlar o valor do input
  // Inicializamos com o valor do contexto, mas usamos uma string para o input
  const [goalInput, setGoalInput] = useState(String(dailyGoal));

  // 3. Efeito para sincronizar o input caso a meta global mude em outro lugar
  // (útil para futuras implementações)
  useEffect(() => {
    setGoalInput(String(dailyGoal));
  }, [dailyGoal]);

  // 4. Função para lidar com o salvamento da meta
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newGoal = parseInt(goalInput, 10);

    // Validação simples
    if (isNaN(newGoal) || newGoal < 0) {
      toast.error('Por favor, insira um número válido.');
      return;
    }

    setDailyGoal(newGoal);
    toast.success('Meta diária atualizada!');
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-2xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-100">Configurações</h1>
        <p className="text-zinc-400 mt-1">Personalize suas metas e preferências.</p>
      </header>

      <div className="bg-zinc-800 p-6 rounded-lg shadow-lg">
        <form onSubmit={handleSubmit}>
          <label htmlFor="dailyGoal" className="block text-lg font-medium text-zinc-200">
            Meta Diária de Tickets
          </label>
          <p className="text-sm text-zinc-400 mt-1 mb-4">
            Defina quantos tickets você pretende resolver por dia.
          </p>
          <div className="flex items-center space-x-4">
            <div className="relative flex-grow">
               <Target className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
               <input
                id="dailyGoal"
                type="number"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                min="0"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-md pl-10 pr-4 py-2 text-zinc-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-md transition-colors duration-200"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}