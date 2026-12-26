import type { FillNeed } from "../need/need";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import type { TicketSettings } from "./ticket-settings";
import type { TicketSettingsRepository } from "./ticket-settings.repository";
import type { TicketSplitter } from "./ticket-splitter";

/** Un ticket fill par tranche d'énergie manquante, arrondi au supérieur (voir `TicketConfig`). */
export class FillTicketSplitter implements TicketSplitter<FillNeed> {
  private readonly ticketSettingsRepository: TicketSettingsRepository;

  constructor(ticketSettingsRepository: TicketSettingsRepository) {
    this.ticketSettingsRepository = ticketSettingsRepository;
  }

  split(need: FillNeed): Ticket[] {
    const ticketSettings: TicketSettings = this.ticketSettingsRepository.get();
    const count = Math.ceil(need.missing / ticketSettings.energyPerFillTicket);
    const tickets: Ticket[] = [];
    for (let index = 0; index < count; index++) {
      tickets.push({
        id: ticketId(need.type, need.targetId, index),
        type: need.type,
        targetId: need.targetId,
        roomName: need.roomName,
        priority: ticketSettings.priority.fill,
      });
    }
    return tickets;
  }
}
