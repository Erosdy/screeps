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
}
