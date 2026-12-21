import type { RoomThreat } from "./room-threat";

/** Ce que l'ennemi fait dans une de nos rooms. */
export interface ThreatRepository {
  /** Hostiles présents dans la room ; `undefined` si on n'y a pas de vision. */
  findThreat(roomName: string): RoomThreat | undefined;

  /**
   * Ids des objets détruits dans la room au tick précédent (journal d'événements), à nous ou non :
   * le journal ne dit pas à qui ils appartenaient.
   */
  findDestroyedIds(roomName: string): string[];
}
