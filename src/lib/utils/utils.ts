import { type Ticket as TicketType } from "@/context/TicketContext";

// Função para exportar tickets para um arquivo CSV
export function exportToCsv(tickets: TicketType[], date: string) {
  if (tickets.length === 0) {
    alert("Não há tickets para exportar nesta data.");
    return;
  }

  // 1. Cria o cabeçalho do CSV
  const headers = "ID do Ticket,Data,Hora\n";

  // 2. Mapeia os dados dos tickets para as linhas do CSV
  const rows = tickets.map(ticket => {
    const ticketDate = new Date(ticket.timestamp);
    const datePart = ticketDate.toLocaleDateString('pt-BR');
    const timePart = ticketDate.toLocaleTimeString('pt-BR');
    return `${ticket.id},${datePart},${timePart}\n`;
  }).join('');

  // 3. Combina cabeçalho e linhas
  const csvContent = headers + rows;

  // 4. Cria um "Blob" (um objeto de arquivo) com o conteúdo
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

  // 5. Cria um link temporário para iniciar o download
  const link = document.createElement("a");
  if (link.download !== undefined) { // Verifica se o navegador suporta o download
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `tickets-${date}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}