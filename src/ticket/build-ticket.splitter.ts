import type { BuildNeed } from "../need/need";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import { TicketConfig } from "./ticket-config";
import type { TicketSplitter } from "./ticket-splitter";

/** Un ticket build par tranche d'énergie restante, plafonné par chantier (voir `TicketConfig`). */
export class BuildTicketSplitter implements TicketSplitter<BuildNeed> {
  split(need: BuildNeed): Ticket[] {
    const count = Math.min(
      Math.ceil(need.missing / TicketConfig.energyPerBuildTicket),
      TicketConfig.maxCreepsPerSite,
    );
    const tickets: Ticket[] = [];
    for (let index = 0; index < count; index++) {
      tickets.push({
        id: ticketId(need.type, need.targetId, index),
        type: need.type,
        targetId: need.targetId,
        roomName: need.roomName,
        priority: TicketConfig.priority.build,
      });
    }
    return tickets;
  }
}
