import type { SpawnTicket } from "../ticket/ticket";
import type { SpawnSettings } from "./spawn-settings";
import type { SpawnState } from "./spawn-state";

/** Ce que le behaviour tree d'un spawn voit pendant un tick, construit par `RunSpawnsPhase`. */
export interface SpawnContext {
  readonly spawn: SpawnState;
  readonly ticket: SpawnTicket | undefined;
  /** Creeps présents dans la room : à zéro, il faut redémarrer avec l'énergie disponible. */
  readonly roomCreepCount: number;
  /** Réglages du spawn du tick (motif du corps, seuil de recovery). */
  readonly spawnSettings: SpawnSettings;
}
