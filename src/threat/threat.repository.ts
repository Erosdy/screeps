import type { LostObject } from "./lost-object";
import type { RoomThreat } from "./room-threat";

/** Ce que l'ennemi fait dans nos rooms : hostiles présents et pertes subies. */
export interface ThreatRepository {
  /** Une entrée par room possédée, calme ou non. */
  findRoomThreats(): RoomThreat[];

  /**
   * Nos creeps et structures détruits au tick précédent (journal d'événements des rooms).
   * À appeler une fois par tick : chaque appel mémorise ce qu'on possède pour le tick suivant.
   */
  findLosses(): LostObject[];
}
