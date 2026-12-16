import type { Position } from "../map/position";
import type { Ticket } from "./ticket";

/** Accès aux cibles des tickets. */
export interface TicketTargetRepository {
  /** Position d'une cible, ou `undefined` si elle n'existe plus ou n'est pas visible. */
  findPosition(targetId: Ticket["targetId"]): Position | undefined;
}
