import type { HostilePart } from "../threat/hostile-part";
import type { SourceMetrics } from "./source-metrics";

/** État d'une room possédée à la fin d'un tick. */
export interface RoomMetrics {
  readonly rcl: number;
  readonly progress: number;
  readonly progressTotal: number;
  /** Ticks avant que le controller perde un niveau. */
  readonly ticksToDowngrade: number;
  /** Sous ce nombre de ticks, un ticket upgrade passe devant les autres : explique un build délaissé. */
  readonly downgradeThreshold: number;
  readonly energy: number;
  readonly energyCapacity: number;
  /** Énergie en réserve : storage, terminal et containers. `energy` ne compte que spawns et extensions. */
  readonly storedEnergy: number;
  /** Capacité de ces réserves. Le ratio se calcule côté Grafana : on publie les valeurs brutes. */
  readonly storedEnergyCapacity: number;
  /** Creeps de la room qui récoltent (moitié « vide → plein » du trajet). */
  readonly creepsHarvesting: number;
  /** Creeps qui livrent leur ticket. */
  readonly creepsDelivering: number;
  /** Creeps pleins sans ticket : ils attendent du travail, signe qu'il y a trop de creeps. */
  readonly creepsWaiting: number;
  /** Population cible : places pour récolter autour des sources (ADR 0006). */
  readonly creepsTarget: number;
  /** Nos spawns dans la room : 0 veut dire qu'elle ne peut plus produire de creeps. */
  readonly spawns: number;
  /** Creeps hostiles présents. */
  readonly hostiles: number;
  /** Parts de ces hostiles, par type : ce qu'ils peuvent nous faire. */
  readonly hostileParts: Readonly<Record<HostilePart, number>>;
  /** Sources de la room, par id. */
  readonly sources: Readonly<Record<string, SourceMetrics>>;
}
