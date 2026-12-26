import type { BuildNeed } from "../need/need";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import type { TicketSettings } from "./ticket-settings";
import type { TicketSettingsRepository } from "./ticket-settings.repository";
import type { TicketSplitter } from "./ticket-splitter";

/** Un ticket build par tranche d'énergie restante, plafonné par chantier (voir `TicketConfig`). */
export class BuildTicketSplitter implements TicketSplitter<BuildNeed> {
  private readonly ticketSettingsRepository: TicketSettingsRepository;

  constructor(ticketSettingsRepository: TicketSettingsRepository) {
    this.ticketSettingsRepository = ticketSettingsRepository;
  }

  split(need: BuildNeed): Ticket[] {
    const ticketSettings: TicketSettings = this.ticketSettingsRepository.get();
    const count = Math.min(
      Math.ceil(need.missing / ticketSettings.energyPerBuildTicket),
      ticketSettings.maxCreepsPerSite,
    );
    const tickets: Ticket[] = [];
    for (let index = 0; index < count; index++) {
      tickets.push({
        id: ticketId(need.type, need.targetId, index),
        type: need.type,
        targetId: need.targetId,
        roomName: need.roomName,
        priority: ticketSettings.priority.build,
      });
    }
    return tickets;
  }
}
