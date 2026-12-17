import type { BuildNeed } from "../need/need";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import { TicketPriority } from "./ticket-priority";
import type { TicketSplitter } from "./ticket-splitter";

/** Énergie portée par un creep de base (`WORK, CARRY, MOVE`) : la taille d'un ticket build. */
const BUILD_UNIT = 50;
/** Au-delà, un gros chantier aspirerait toute la colonie et rien d'autre n'avancerait. */
const MAX_CREEPS_PER_SITE = 3;

/** Un ticket build par tranche de 50 énergie restante, 3 au plus par chantier. */
export class BuildTicketSplitter implements TicketSplitter<BuildNeed> {
  split(need: BuildNeed): Ticket[] {
    const count = Math.min(Math.ceil(need.missing / BUILD_UNIT), MAX_CREEPS_PER_SITE);
    const tickets: Ticket[] = [];
    for (let index = 0; index < count; index++) {
      tickets.push({
        id: ticketId(need.type, need.targetId, index),
        type: need.type,
        targetId: need.targetId,
        roomName: need.roomName,
        priority: TicketPriority.Build,
      });
    }
    return tickets;
  }
}
