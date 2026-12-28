import type { SourceEnergy } from "./source-energy";

/** État d'une source d'énergie à la fin d'un tick. */
export interface SourceMetrics extends SourceEnergy {
  /** Places pour récolter autour de la source. */
  readonly slots: number;
  /** Creeps qui ont réservé une place : au-delà de `slots`, ils font la queue. */
  readonly reserved: number;
}
