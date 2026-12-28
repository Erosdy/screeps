import type { HostilePart } from "../threat/hostile-part";
import type { RoomState } from "./room-state";
import type { SourceMetrics } from "./source-metrics";

/** État d'une room possédée à la fin d'un tick : ce que dit `Game`, et ce qu'en déduit le bot. */
export interface RoomMetrics extends RoomState {
  /** Sous ce nombre de ticks, un ticket upgrade passe devant les autres : explique un build délaissé. */
  readonly downgradeThreshold: number;
  /** Creeps de la room qui récoltent (moitié « vide → plein » du trajet). */
  readonly creepsHarvesting: number;
  /** Creeps qui livrent leur ticket. */
  readonly creepsDelivering: number;
  /** Creeps pleins sans ticket : ils attendent du travail, signe qu'il y a trop de creeps. */
  readonly creepsWaiting: number;
  /** Population cible, fixée par `PopulationService` (ADR 0006). */
  readonly creepsTarget: number;
  /** Creeps hostiles présents. */
  readonly hostiles: number;
  /** Parts de ces hostiles, par type : ce qu'ils peuvent nous faire. */
  readonly hostileParts: Readonly<Record<HostilePart, number>>;
  /** Sources de la room, par id. */
  readonly sources: Readonly<Record<string, SourceMetrics>>;
}
