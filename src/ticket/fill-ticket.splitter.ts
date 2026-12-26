import type { FillNeed } from "../need/need";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import { TicketConfig } from "./ticket-config";
import type { TicketSplitter } from "./ticket-splitter";

/** Un ticket fill par tranche d'énergie manquante, arrondi au supérieur (voir `TicketConfig`). */
export class FillTicketSplitter implements TicketSplitter<FillNeed> {
  split(need: FillNeed): Ticket[] {
    const count = Math.ceil(need.missing / TicketConfig.energyPerFillTicket);
    const tickets: Ticket[] = [];
    for (let index = 0; index < count; index++) {
      tickets.push({
        id: ticketId(need.type, need.targetId, index),
        type: need.type,
        targetId: need.targetId,
        roomName: need.roomName,
        priority: TicketConfig.priority.fill,
      });
    }
    return tickets;
  }
}
