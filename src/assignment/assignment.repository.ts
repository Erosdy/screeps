import type { Ticket } from "../ticket/ticket";
import type { TicketId } from "../ticket/ticket-id";
import type { CreepAssignment } from "./creep-assignment";
import type { Position } from "./position";

/** Accès aux assignations creep → ticket, persistées dans `Memory.creeps[nom].ticketId`. */
export interface AssignmentRepository {
  /** Les creeps vivants, hors creeps en train de spawner. */
  findCreeps(): CreepAssignment[];

  /** Position d'une cible de ticket, ou `undefined` si elle n'existe plus ou n'est pas visible. */
  findTargetPosition(targetId: Ticket["targetId"]): Position | undefined;

  assign(creepName: string, ticketId: TicketId): void;

  release(creepName: string): void;

  setWorking(creepName: string, working: boolean): void;

  /** Réserve une source, ou efface la réservation avec `undefined`. */
  setSource(creepName: string, sourceId: Id<Source> | undefined): void;
}
