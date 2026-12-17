import type { CreepTicket, SpawnTicket, Ticket } from "./ticket";
import { TicketType } from "./ticket-type";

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

  /** Les tickets que prennent les creeps. */
  creepTickets(): CreepTicket[] {
    const tickets: CreepTicket[] = [];
    for (const ticket of this.tickets) {
      if (ticket.type !== TicketType.Spawn) {
        tickets.push(ticket);
      }
    }
    return tickets;
  }

  /** Les tickets que prennent les spawns. */
  spawnTickets(): SpawnTicket[] {
    const tickets: SpawnTicket[] = [];
    for (const ticket of this.tickets) {
      if (ticket.type === TicketType.Spawn) {
        tickets.push(ticket);
      }
    }
    return tickets;
  }
}
