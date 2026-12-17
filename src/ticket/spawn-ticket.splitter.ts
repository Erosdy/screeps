import type { SpawnNeed } from "../need/need";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import { TicketPriority } from "./ticket-priority";
import type { TicketSplitter } from "./ticket-splitter";

/** Un ticket par creep manquant : chaque spawn libre de la room en prend un. */
export class SpawnTicketSplitter implements TicketSplitter<SpawnNeed> {
  split(need: SpawnNeed): Ticket[] {
    const tickets: Ticket[] = [];
    for (let index = 0; index < need.missing; index++) {
      tickets.push({
        id: ticketId(need.type, need.roomName, index),
        type: need.type,
        roomName: need.roomName,
        priority: TicketPriority.Spawn,
      });
    }
    return tickets;
  }
}
