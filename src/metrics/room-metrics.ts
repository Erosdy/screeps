import type { SourceMetrics } from "./source-metrics";

/** État d'une room possédée à la fin d'un tick. */
export interface RoomMetrics {
  readonly rcl: number;
  readonly progress: number;
  readonly progressTotal: number;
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
  /** Sources de la room, par id. */
  readonly sources: Readonly<Record<string, SourceMetrics>>;
}
