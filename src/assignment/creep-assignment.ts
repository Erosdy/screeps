import type { Position } from "./position";

/** Un creep sorti du spawn, avec son énergie et le ticket qu'il tient éventuellement. */
export interface CreepAssignment {
  readonly creepName: string;
  readonly ticketId: string | undefined;
  readonly pos: Position;
  readonly energy: number;
  readonly energyCapacity: number;
  /** Vrai de plein à vide (il consomme), faux de vide à plein (il récolte). */
  readonly working: boolean;
  /** Source réservée pour récolter, effacée quand le creep passe `working`. */
  readonly sourceId: string | undefined;
}
