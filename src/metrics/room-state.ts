/** Valeurs d'une room possédée lues telles quelles dans `Game`. */
export interface RoomState {
  readonly rcl: number;
  readonly progress: number;
  readonly progressTotal: number;
  /** Ticks avant que le controller perde un niveau. */
  readonly ticksToDowngrade: number;
  readonly energy: number;
  readonly energyCapacity: number;
  /** Énergie en réserve : storage, terminal et containers. `energy` ne compte que spawns et extensions. */
  readonly storedEnergy: number;
  /** Capacité de ces réserves. Le ratio se calcule côté Grafana : on publie les valeurs brutes. */
  readonly storedEnergyCapacity: number;
  /** Nos spawns dans la room : 0 veut dire qu'elle ne peut plus produire de creeps. */
  readonly spawns: number;
}
