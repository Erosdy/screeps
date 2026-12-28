import type { UpgradeNeed } from "../need/need";
import type { PlanningContext } from "./planning-context";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import type { TicketSettings } from "./ticket-settings";
import type { TicketSettingsRepository } from "./ticket-settings.repository";
import type { TicketSplitter } from "./ticket-splitter";

/**
 * Autant de tickets upgrade que de creeps : un creep sans autre travail ne reste jamais inactif.
 * Quand le controller approche de la perte d'un niveau, le premier ticket devient urgent. Un seul
 * suffit : chaque tick d'upgrade rend 100 ticks au controller, donc un trajet en rend des milliers.
 */
export class UpgradeTicketSplitter implements TicketSplitter<UpgradeNeed> {
  private readonly ticketSettingsRepository: TicketSettingsRepository;

  constructor(ticketSettingsRepository: TicketSettingsRepository) {
    this.ticketSettingsRepository = ticketSettingsRepository;
  }

  split(need: UpgradeNeed, context: PlanningContext): Ticket[] {
    const ticketSettings: TicketSettings = this.ticketSettingsRepository.get();
    const { priority, downgradeThreshold } = ticketSettings;
    const isUrgent = need.ticksToDowngrade < downgradeThreshold;
    const tickets: Ticket[] = [];
    for (let index = 0; index < context.creepCount; index++) {
      tickets.push({
        id: ticketId(need.type, need.targetId, index),
        type: need.type,
        targetId: need.targetId,
        roomName: need.roomName,
        priority: isUrgent && index === 0 ? priority.urgentUpgrade : priority.upgrade,
      });
    }
    return tickets;
  }
}
