import type { UpgradeNeed } from "../need/need";
import type { PlanningContext } from "./planning-context";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import { TicketConfig } from "./ticket-config";
import type { TicketSplitter } from "./ticket-splitter";

/** Autant de tickets upgrade que de creeps : un creep sans autre travail ne reste jamais inactif. */
export class UpgradeTicketSplitter implements TicketSplitter<UpgradeNeed> {
  split(need: UpgradeNeed, context: PlanningContext): Ticket[] {
    const tickets: Ticket[] = [];
    for (let index = 0; index < context.creepCount; index++) {
      tickets.push({
        id: ticketId(need.type, need.targetId, index),
        type: need.type,
        targetId: need.targetId,
        roomName: need.roomName,
        priority: TicketConfig.priority.upgrade,
      });
    }
    return tickets;
  }
}
