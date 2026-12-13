import type { Need } from "../need/need";
import type { Ticket } from "./ticket";
import { ticketId } from "./ticket-id";
import { TicketPriority } from "./ticket-priority";
import { TicketType } from "./ticket-type";

/** Énergie portée par un creep de base (`WORK, CARRY, MOVE`) : la taille d'un ticket fill. */
const FILL_UNIT = 50;

/**
 * Transforme les needs en tickets : décide combien de creeps travaillent sur chaque besoin
 * (ADR 0006). Les index partent de 0 : quand un besoin diminue, ce sont les tickets aux plus
 * grands index qui disparaissent.
 */
export class TicketPlanner {
  plan(needs: readonly Need[], creepCount: number): Ticket[] {
    const tickets: Ticket[] = [];
    for (const need of needs) {
      switch (need.type) {
        case TicketType.Fill: {
          const count = Math.ceil(need.missing / FILL_UNIT);
          for (let index = 0; index < count; index++) {
            tickets.push({
              id: ticketId(need.type, need.targetId, index),
              type: need.type,
              targetId: need.targetId,
              priority: TicketPriority.Fill,
            });
          }
          break;
        }
        case TicketType.Upgrade: {
          // Autant de tickets que de creeps : un creep sans autre travail ne reste jamais inactif.
          for (let index = 0; index < creepCount; index++) {
            tickets.push({
              id: ticketId(need.type, need.targetId, index),
              type: need.type,
              targetId: need.targetId,
              priority: TicketPriority.Upgrade,
            });
          }
          break;
        }
      }
    }
    return tickets;
  }
}
