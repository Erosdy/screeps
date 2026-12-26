import type { CreepRepository } from "../creep/creep.repository";
import type { CreepState } from "../creep/creep-state";
import type { Ticket } from "../ticket/ticket";
import type { TicketBoard } from "../ticket/ticket-board";
import type { TicketCounts } from "./ticket-counts";

/**
 * Compte les tickets du tick par room et par type, et ceux qu'un creep tient. Répond à « pourquoi
 * ce chantier n'avance pas ? » : des tickets sans personne dessus, ou pas de ticket du tout.
 */
export class TicketStatsService {
  private readonly ticketBoard: TicketBoard;
  private readonly creepRepository: CreepRepository;

  constructor(ticketBoard: TicketBoard, creepRepository: CreepRepository) {
    this.ticketBoard = ticketBoard;
    this.creepRepository = creepRepository;
  }

  countByRoom(): Record<string, Record<string, TicketCounts>> {
    const creeps: CreepState[] = this.creepRepository.findReady();
    const heldIds = new Set<string>();
    for (const creep of creeps) {
      if (creep.ticketId !== undefined) {
        heldIds.add(creep.ticketId);
      }
    }

    const counts: Record<string, Record<string, { total: number; assigned: number }>> = {};
    const tickets: readonly Ticket[] = this.ticketBoard.all();
    for (const ticket of tickets) {
      const roomCounts = counts[ticket.roomName] ?? {};
      const typeCounts = roomCounts[ticket.type] ?? { total: 0, assigned: 0 };
      typeCounts.total++;
      if (heldIds.has(ticket.id)) {
        typeCounts.assigned++;
      }
      roomCounts[ticket.type] = typeCounts;
      counts[ticket.roomName] = roomCounts;
    }
    return counts;
  }
}
