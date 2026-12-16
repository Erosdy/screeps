import type { Position } from "../map/position";

/** Un creep sorti du spawn : son énergie et les décisions de son cycle (ticket, `working`, source). */
export interface CreepState {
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
