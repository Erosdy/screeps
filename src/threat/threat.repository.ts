import type { LostObject } from "./lost-object";
import type { RoomThreat } from "./room-threat";

/** Ce que l'ennemi fait dans une de nos rooms : hostiles présents et pertes subies. */
export interface ThreatRepository {
  /** Hostiles présents dans la room ; `undefined` si on n'y a pas de vision. */
  findThreat(roomName: string): RoomThreat | undefined;

  /**
   * Nos creeps et structures de la room détruits au tick précédent (journal d'événements).
   * À appeler une fois par tick et par room : chaque appel mémorise ce qu'on y possède pour le
   * tick suivant.
   */
  findLosses(roomName: string): LostObject[];
}
