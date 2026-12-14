import type { FillNeed } from "../need/need";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import { TicketPriority } from "./ticket-priority";
import type { TicketSplitter } from "./ticket-splitter";

/** Énergie portée par un creep de base (`WORK, CARRY, MOVE`) : la taille d'un ticket fill. */
const FILL_UNIT = 50;

/** Un ticket fill par tranche de 50 énergie manquante, arrondi au supérieur. */
export class FillTicketSplitter implements TicketSplitter<FillNeed> {
  split(need: FillNeed): Ticket[] {
    const count: number = Math.ceil(need.missing / FILL_UNIT);
    const tickets: Ticket[] = [];
    for (let index = 0; index < count; index++) {
      tickets.push({
        id: ticketId(need.type, need.targetId, index),
        type: need.type,
        targetId: need.targetId,
        roomName: need.roomName,
        priority: TicketPriority.Fill,
      });
    }
    return tickets;
  }
}
