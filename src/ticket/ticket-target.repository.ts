import type { Position } from "../map/position";
import type { CreepTicket } from "./ticket";

/** Accès aux cibles des tickets. */
export interface TicketTargetRepository {
  /** Position d'une cible, ou `undefined` si elle n'existe plus ou n'est pas visible. */
  findPosition(targetId: CreepTicket["targetId"]): Position | undefined;
}
