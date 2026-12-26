import type { TicketId } from "../ticket/ticket-id";
import type { CreepLifespan } from "./creep-lifespan";
import type { CreepState } from "./creep-state";

/** Accès aux creeps et à leur mémoire : ticket, `working` et source réservée. */
export interface CreepRepository {
  /** Supprime la mémoire des creeps qui n'existent plus et renvoie leurs noms. */
  purgeDead(): string[];

  /** Nombre de creeps vivants. */
  count(): number;

  /** Nombre de creeps vivants par room où ils se trouvent, creeps en train de spawner compris. */
  countByRoom(): Map<string, number>;

  /** Nos creeps présents dans la room, creeps en train de spawner compris. */
  findLifespansInRoom(roomName: string): CreepLifespan[];

  /** Les creeps vivants, hors creeps en train de spawner. */
  findReady(): CreepState[];

  setTicket(creepName: string, ticketId: TicketId): void;

  clearTicket(creepName: string): void;

  setWorking(creepName: string, working: boolean): void;

  /** Réserve une source, ou efface la réservation avec `undefined`. */
  setSource(creepName: string, sourceId: Id<Source> | undefined): void;
}
