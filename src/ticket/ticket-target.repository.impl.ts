import type { Position } from "../map/position";
import type { CreepTicket } from "./ticket";
import type { TicketTargetRepository } from "./ticket-target.repository";

/** Lit `Game` à chaque appel, sans en garder de référence. */
export class TicketTargetRepositoryImpl implements TicketTargetRepository {
  findPosition(targetId: CreepTicket["targetId"]): Position | undefined {
    const target: Structure | ConstructionSite | null = Game.getObjectById(targetId);
    if (target === null) {
      return undefined;
    }
    return { x: target.pos.x, y: target.pos.y, roomName: target.pos.roomName };
  }
}
