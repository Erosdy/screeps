import type { Ticket } from "./ticket";

/**
 * Les tickets du tick courant, en heap. Remplacés en entier à chaque tick par
 * `PlanTicketsPhase` : rien à reconstruire après un global reset.
 */
export class TicketBoard {
  private tickets: readonly Ticket[] = [];

  replace(tickets: readonly Ticket[]): void {
    this.tickets = tickets;
  }

  all(): readonly Ticket[] {
    return this.tickets;
  }
}
