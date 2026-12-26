import type { SpawnNeed } from "../need/need";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import type { TicketSettings } from "./ticket-settings";
import type { TicketSettingsRepository } from "./ticket-settings.repository";
import type { TicketSplitter } from "./ticket-splitter";

/** Un ticket par creep manquant : chaque spawn libre de la room en prend un. */
export class SpawnTicketSplitter implements TicketSplitter<SpawnNeed> {
  private readonly ticketSettingsRepository: TicketSettingsRepository;

  constructor(ticketSettingsRepository: TicketSettingsRepository) {
    this.ticketSettingsRepository = ticketSettingsRepository;
  }

  split(need: SpawnNeed): Ticket[] {
    const ticketSettings: TicketSettings = this.ticketSettingsRepository.get();
    const tickets: Ticket[] = [];
    for (let index = 0; index < need.missing; index++) {
      tickets.push({
        id: ticketId(need.type, need.roomName, index),
        type: need.type,
        roomName: need.roomName,
        priority: ticketSettings.priority.spawn,
      });
    }
    return tickets;
  }
}
